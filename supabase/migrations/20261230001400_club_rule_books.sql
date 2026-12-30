begin;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('ignite-rule-books','ignite-rule-books',true,5242880,array['application/pdf']);

-- Only new, versioned PDFs for existing Cyborg & e-Yantra events.
create policy ignite_rule_book_upload on storage.objects for insert to authenticated
with check (
 bucket_id = 'ignite-rule-books'
 and name ~ '^[a-z0-9-]+/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}[.]pdf$'
 and split_part(name,'/',1) in (
   select e->>'id' from public.ignite_catalog c, jsonb_array_elements(c.data->'events') e
   where c.id=1 and e->>'category'='club-cyborg-eyantra'
 )
 and ((select public.ignite_admin()) or split_part(name,'/',1) in (select public.ignite_my_events()))
);

-- Publish separately from the event form so unrelated edits stay intact.
-- Only a UUID is stored. A null file_id unlists the PDF.
create function public.ignite_set_rule_book(event_id text, file_id uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 catalog jsonb;
 contest jsonb;
 position_index int;
begin
 if not public.ignite_admin() and public.ignite_club() is distinct from 'club-cyborg-eyantra'
 then raise exception 'No rule book access'; end if;
 select data into strict catalog from public.ignite_catalog where id=1 for update;
 select e, n-1 into contest, position_index
 from jsonb_array_elements(catalog->'events') with ordinality t(e,n)
 where e->>'id'=event_id and e->>'category'='club-cyborg-eyantra';
 if contest is null then raise exception 'Choose a Cyborg & e-Yantra event'; end if;
 if file_id is null then
   contest := contest - 'ruleBook';
 else
   if not exists (select from storage.objects
     where bucket_id='ignite-rule-books' and name=event_id||'/'||file_id::text||'.pdf')
   then raise exception 'Upload the rule book for this event first'; end if;
   contest := jsonb_set(contest,'{ruleBook}',to_jsonb(file_id));
 end if;
 update public.ignite_catalog set data=jsonb_set(catalog,array['events',position_index::text],contest)
 where id=1 returning data into catalog;
 perform public.ignite_log('club-cyborg-eyantra',
   case when file_id is null then 'Rule book unlisted' else 'Rule book published' end,
   contest->>'name');
 return catalog;
end $$;
revoke all on function public.ignite_set_rule_book(text,uuid) from public, anon, authenticated;
grant execute on function public.ignite_set_rule_book(text,uuid) to authenticated;
commit;
