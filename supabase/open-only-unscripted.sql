-- Opens registration for UNSCRIPTED only and closes every other event.
-- Changes nothing except each event's "closed" setting. Safe to run again.
-- To open another event later: /admin/events > Edit > clear "Close registration" > Save.
update public.ignite_catalog
set data = jsonb_set(data, '{events}', (
  select jsonb_agg(e || jsonb_build_object('closed', e->>'id' <> 'unscripted') order by n)
  from jsonb_array_elements(data->'events') with ordinality as x(e, n)
))
where id = 1;

-- Expect one row: unscripted
select e->>'id' as open_event
from public.ignite_catalog, jsonb_array_elements(data->'events') e
where not (e->>'closed')::boolean;
