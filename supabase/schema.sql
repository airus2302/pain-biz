create extension if not exists "pgcrypto";

create table if not exists profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  job_role text,
  industry text,
  team_size text,
  region text,
  tools text[],
  plan text default 'Free',
  created_at timestamptz default now()
);

create table if not exists pain_points (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete cascade,
  raw_text text not null,
  normalized_problem text,
  context_jsonb jsonb,
  created_at timestamptz default now()
);

create table if not exists ideas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete cascade,
  title text not null,
  summary text,
  tags text[],
  status text check (status is null or status in ('new', 'researching', 'validating', 'paused', 'archived')),
  created_at timestamptz default now()
);

create table if not exists validation_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete cascade,
  pain_point_id uuid references pain_points (id) on delete cascade,
  idea_id uuid references ideas (id),
  scores jsonb,
  grade text,
  created_at timestamptz default now()
);

create table if not exists evidence (
  id uuid primary key default gen_random_uuid(),
  run_id uuid references validation_runs (id) on delete cascade,
  dimension text not null,
  source_name text not null,
  source_url text,
  snippet text,
  metric_jsonb jsonb,
  collected_at timestamptz default now()
);

create table if not exists usage_counters (
  user_id uuid references auth.users (id) on delete cascade,
  yyyymm text not null,
  runs_count int default 0,
  primary key (user_id, yyyymm)
);

comment on column pain_points.context_jsonb is
  'Structured guide responses: frequency, current_workaround, cost_or_risk, payer';
comment on column ideas.status is
  'Status enum: new, researching, validating, paused, archived';

alter table profiles enable row level security;
alter table pain_points enable row level security;
alter table ideas enable row level security;
alter table validation_runs enable row level security;
alter table evidence enable row level security;
alter table usage_counters enable row level security;

create policy "profiles_select" on profiles
  for select using (auth.uid() = user_id);
create policy "profiles_insert" on profiles
  for insert with check (auth.uid() = user_id);
create policy "profiles_update" on profiles
  for update using (auth.uid() = user_id);

create policy "pain_points_select" on pain_points
  for select using (auth.uid() = user_id);
create policy "pain_points_insert" on pain_points
  for insert with check (auth.uid() = user_id);

create policy "ideas_select" on ideas
  for select using (auth.uid() = user_id);
create policy "ideas_insert" on ideas
  for insert with check (auth.uid() = user_id);
create policy "ideas_update" on ideas
  for update using (auth.uid() = user_id);

create policy "validation_runs_select" on validation_runs
  for select using (auth.uid() = user_id);
create policy "validation_runs_insert" on validation_runs
  for insert with check (auth.uid() = user_id);
create policy "validation_runs_update" on validation_runs
  for update using (auth.uid() = user_id);

create policy "evidence_select" on evidence
  for select using (
    auth.uid() = (
      select user_id from validation_runs where validation_runs.id = evidence.run_id
    )
  );
create policy "evidence_insert" on evidence
  for insert with check (
    auth.uid() = (
      select user_id from validation_runs where validation_runs.id = evidence.run_id
    )
  );

create policy "usage_counters_select" on usage_counters
  for select using (auth.uid() = user_id);
create policy "usage_counters_insert" on usage_counters
  for insert with check (auth.uid() = user_id);
create policy "usage_counters_update" on usage_counters
  for update using (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (user_id, plan)
  values (new.id, 'Free')
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
