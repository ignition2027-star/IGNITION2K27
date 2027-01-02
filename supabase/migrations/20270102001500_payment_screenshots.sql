begin;
-- Paid registrations need a screenshot of the UPI payment. It goes to a private bucket:
-- only the main admin and the event's club admins can open it.
-- The file sits under the registration's receipt, and can only be added before that registration is saved.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('ignite-payment-proofs','ignite-payment-proofs',false,1048576,array['image/jpeg'])
on conflict(id) do update set public=excluded.public,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

-- Students are not signed in and cannot read registrations, so this answers for them.
create or replace function public.ignite_receipt_used(receipt text) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select from public.ignite_entries e where e.data->>'order'=receipt)
$$;
revoke all on function public.ignite_receipt_used(text) from public;
grant execute on function public.ignite_receipt_used(text) to anon, authenticated;

drop policy if exists ignite_proof_upload on storage.objects;
create policy ignite_proof_upload on storage.objects for insert to anon, authenticated with check(
 bucket_id='ignite-payment-proofs'
 and name ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}[.]jpg$'
 and not public.ignite_receipt_used(split_part(name,'/',1)));

drop policy if exists ignite_proof_read on storage.objects;
create policy ignite_proof_read on storage.objects for select to authenticated using(
 bucket_id='ignite-payment-proofs'
 and ((select public.ignite_admin()) or exists(select from public.ignite_entries e
  where e.data->>'order'=split_part(name,'/',1) and e.data->>'event' in (select public.ignite_my_events()))));

-- Same as 20261226000900 apart from the "proof" screenshot every paid selection needs. Existing grants stay in place.
create or replace function public.ignite_register_pass(participant jsonb, selections jsonb, receipt uuid)
returns uuid language plpgsql security definer set search_path='' as $$
declare
 catalog jsonb;
 item jsonb;
 contest jsonb;
 members jsonb;
 seats int;
 reg_id text;
 email text:=lower(trim(participant->>'email'));
 price int;
 confirmed boolean;
begin
 if receipt is null then raise exception 'Invalid registration'; end if;
 if jsonb_typeof(participant) is distinct from 'object' or jsonb_typeof(selections) is distinct from 'array'
 or length(participant::text)>2048 or length(selections::text)>64000 then raise exception 'Invalid registration'; end if;
 if exists(select from unnest(array['name','email','mobile','college','branch','year']) k
   where jsonb_typeof(participant->k) is distinct from 'string' or length(trim(participant->>k)) not between 1 and 254)
 or email !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$' or participant->>'mobile' !~ '^[0-9]{10}$'
 or jsonb_array_length(selections) <>1
 or (select count(distinct x->>'event') from jsonb_array_elements(selections) x)<>jsonb_array_length(selections)
 then raise exception 'Invalid registration'; end if;
 select data into strict catalog from public.ignite_catalog where id=1 for update;
 -- The lock above serializes submissions, so a retry after a lost connection finds the first one.
 if exists(select from public.ignite_entries e where e.data->>'order'=receipt::text) then return receipt; end if;
 for item in select value from jsonb_array_elements(selections) loop
   select e into contest from jsonb_array_elements(catalog->'events') e where e->>'id'=item->>'event';
   if contest is null or (catalog->'settings'->>'closed')::boolean or (contest->>'closed')::boolean
     or (contest->>'hidden')::boolean or nullif(contest->>'deadline','')::timestamp <= now() at time zone 'Asia/Kolkata'
     or not exists(select from jsonb_array_elements(catalog->'categories') c where c->>'id'=contest->>'category' and not coalesce((c->>'hidden')::boolean,false))
   then raise exception 'Event unavailable'; end if;
   if exists(select from public.ignite_entries e where e.data->>'event'=contest->>'id' and e.data->>'status'<>'Cancelled'
      and (e.data->>'email'=email or e.data->>'mobile'=participant->>'mobile'))
   then raise exception 'Already registered'; end if;
   members:=item->'members';
   if jsonb_typeof(members) is distinct from 'array' or exists(select from jsonb_array_elements(members) x
       where jsonb_typeof(x)<>'string' or length(trim(x#>>'{}')) not between 1 and 300)
   then raise exception 'Invalid team'; end if;
   seats:=1+jsonb_array_length(members);
   if ((contest->>'size')::int>0 and seats>(contest->>'size')::int)
      or seats<coalesce((contest->>'min')::int,case when (contest->>'size')::int=1 then 1 else 2 end)
      or (seats>1 and coalesce(length(trim(item->>'team')),0) not between 1 and 150)
   then raise exception 'Invalid team size'; end if;
   if (contest->>'limit')::int>0 and seats+(select coalesce(sum(1+jsonb_array_length(data->'members')),0)
     from public.ignite_entries where data->>'event'=contest->>'id' and data->>'status'<>'Cancelled')>(contest->>'limit')::int
   then raise exception 'Event full'; end if;
   -- Short enough to type at the gate when a camera cannot read the QR.
   loop
     reg_id:='IGN-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,8));
     exit when not exists(select from public.ignite_entries e where e.id=reg_id);
   end loop;
   price:=(contest->>'fee')::int;
   if contest->>'id'='idea-hackathon' then
     if coalesce(item->>'audience','') not in ('Internal','External') then raise exception 'Select affiliation'; end if;
     if item->>'audience'='External' then price:=100; end if;
   end if;
   if contest->>'id'='cad-workshop' and price=0 then raise exception 'Fee pending'; end if;
   if contest->>'feeLabel' ilike '%per person%' then price:=price*seats; end if;
   if price is null or price<0 or (item->>'amount')::int is distinct from price then raise exception 'Fee changed'; end if;
   if price>0 and (coalesce(contest->>'paymentQr','') !~ '^data:image/(png|jpeg);base64,' or
      coalesce(item->>'utr','') !~ '^[0-9]{12}$') then raise exception 'Check payment details'; end if;
   if price>0 and (coalesce(item->>'proof','') !~ ('^'||receipt::text||'/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}[.]jpg$')
      or not exists(select from storage.objects o where o.bucket_id='ignite-payment-proofs' and o.name=item->>'proof'))
   then raise exception 'Upload the payment screenshot again'; end if;
   -- Free entries have no payment to check. Idea Hackathon affiliation is self-declared, so it stays pending.
   confirmed:=price=0 and contest->>'id'<>'idea-hackathon';
   insert into public.ignite_entries(id,data) values(reg_id,jsonb_build_object(
    'id',reg_id,'order',receipt,'email',email,'event',contest->>'id','name',participant->>'name',
    'mobile',participant->>'mobile','college',participant->>'college','branch',participant->>'branch','year',participant->>'year',
    'members',members,'team',coalesce(item->>'team',''),'amount',price,'utr',case when price>0 then item->>'utr' end,'proof',case when price>0 then item->>'proof' end,'feeLabel',contest->>'feeLabel',
    'audience',case when contest->>'id'='idea-hackathon' then item->>'audience' end,
    'date',(now() at time zone 'Asia/Kolkata')::date,
    'status',case when confirmed then 'Confirmed' else 'Pending' end,'paid',confirmed));
 end loop;
 return receipt;
end $$;
commit;
