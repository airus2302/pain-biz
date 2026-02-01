alter table ideas
  add constraint ideas_status_check
  check (status is null or status in ('new', 'researching', 'validating', 'paused', 'archived'));

comment on column pain_points.context_jsonb is
  'Structured guide responses: frequency, current_workaround, cost_or_risk, payer';
comment on column ideas.status is
  'Status enum: new, researching, validating, paused, archived';
