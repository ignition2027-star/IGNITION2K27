-- Answers confirmed by the organizers after update-events-20261226.sql.
-- Run once in the Supabase SQL Editor. Changes only the fields listed for each event.
-- Idea Hackathon is hidden from the public, not deleted: clear "Hide from public" in the dashboard to bring it back.
-- Running it again later would undo newer dashboard edits to these fields.
do $$
declare
 changes jsonb:=$json${
 "telugu-ammayi-telugu-abbayi": {
  "min": 1
 },
 "find-the-culprit": {
  "min": 2
 },
 "e-sports": {
  "min": 4
 },
 "innovation-pitching-on-go-karts": {
  "min": 1
 },
 "project-expo": {
  "min": 2
 },
 "line-follower": {
  "min": 2
 },
 "screening": {
  "coordinators": "K. CHARAN RAJ · 9949855819"
 },
 "idea-hackathon": {
  "hidden": true,
  "closed": true
 },
 "paper-presentations": {
  "min": 1,
  "size": 4,
  "rules": "Must follow the format; maximum 4 authors.\n5-minute presentation and 2-minute Q&A.\nPlagiarism above 15% causes disqualification.",
  "coordinators": "SAHITI · 8897449773\nFaculty coordinator: Dr. Lenin VR, Asst. Professor"
 },
 "robo-fifa": {
  "min": 1,
  "size": 3
 },
 "robo-race": {
  "min": 1,
  "size": 1,
  "feeLabel": "₹300"
 },
 "design-challenge": {
  "min": 1,
  "size": 4
 },
 "cad-workshop": {
  "fee": 200,
  "feeLabel": "₹200"
 }
}$json$;
 catalog jsonb;
begin
 select data into strict catalog from public.ignite_catalog where id=1 for update;
 if exists(select from jsonb_object_keys(changes) k
  where not exists(select from jsonb_array_elements(catalog->'events') e where e->>'id'=k))
 then raise exception 'An event in this list no longer exists. Nothing was changed.'; end if;
 update public.ignite_catalog set data=jsonb_set(catalog,'{events}',(
  select jsonb_agg(e||coalesce(changes->(e->>'id'),'{}'::jsonb) order by n)
  from jsonb_array_elements(catalog->'events') with ordinality x(e,n))) where id=1;
end $$;

-- Check the result.
select e->>'name' as event, e->>'day' as day, e->>'feeLabel' as fee, coalesce(e->>'min','')||'-'||(e->>'size') as team_size, e->>'hidden' as hidden, e->>'limit' as seats
from public.ignite_catalog, jsonb_array_elements(data->'events') e;
