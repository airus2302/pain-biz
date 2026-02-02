alter table profiles enable row level security;
alter table pain_points enable row level security;
alter table ideas enable row level security;
alter table validation_runs enable row level security;
alter table evidence enable row level security;
alter table usage_counters enable row level security;

drop policy if exists "profiles_select" on profiles;
drop policy if exists "profiles_insert" on profiles;
drop policy if exists "profiles_update" on profiles;
drop policy if exists "pain_points_select" on pain_points;
drop policy if exists "pain_points_insert" on pain_points;
drop policy if exists "ideas_select" on ideas;
drop policy if exists "ideas_insert" on ideas;
drop policy if exists "ideas_update" on ideas;
drop policy if exists "validation_runs_select" on validation_runs;
drop policy if exists "validation_runs_insert" on validation_runs;
drop policy if exists "validation_runs_update" on validation_runs;
drop policy if exists "evidence_select" on evidence;
drop policy if exists "evidence_insert" on evidence;
drop policy if exists "usage_counters_select" on usage_counters;
drop policy if exists "usage_counters_insert" on usage_counters;
drop policy if exists "usage_counters_update" on usage_counters;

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
