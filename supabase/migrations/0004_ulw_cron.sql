create extension if not exists pg_cron with schema extensions;

create or replace function public.ulw_cron_job()
returns void
language plpgsql
as $$
declare
  current_yyyymm text := to_char(now() at time zone 'utc', 'YYYYMM');
begin
  insert into public.usage_counters (user_id, yyyymm, runs_count)
  select
    profiles.user_id,
    current_yyyymm,
    0
  from public.profiles
  where not exists (
    select 1
    from public.usage_counters
    where usage_counters.user_id = profiles.user_id
      and usage_counters.yyyymm = current_yyyymm
  );
end;
$$;

do $$
begin
  if not exists (select 1 from cron.job where jobname = 'ulw_daily') then
    perform cron.schedule(
      'ulw_daily',
      '0 3 * * *',
      $cron$select public.ulw_cron_job();$cron$
    );
  end if;
end;
$$;
