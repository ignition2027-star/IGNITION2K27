begin;
-- Club admins may now edit the name, fee and team size of their own events. Every change is listed under Activity.
-- Same as 20261226001200 apart from these fields. Existing grants stay in place.
-- Adding, hiding, moving and deleting events stay with the main admin. Existing registrations keep their amount.
create or replace function public.ignite_save_item(collection text, item jsonb, removing boolean default false) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 main boolean:=public.ignite_admin();
 mine text:=public.ignite_club();
 catalog jsonb;
 list jsonb;
 old jsonb;
 fresh jsonb;
 key text;
 item_club text;
begin
 if not main and mine is null then raise exception 'No dashboard access'; end if;
 if jsonb_typeof(item) is distinct from 'object' or collection not in ('events','categories','notices','settings')
 then raise exception 'Invalid item'; end if;
 select data into strict catalog from public.ignite_catalog where id=1 for update;
 if collection='settings' then
  if not main or removing then raise exception 'Only the main admin can change this'; end if;
  update public.ignite_catalog set data=jsonb_set(catalog,'{settings}',catalog->'settings'||item) where id=1 returning data into catalog;
  perform public.ignite_log(null,'Settings updated','');
  return catalog;
 end if;
 key:=item->>'id';
 if coalesce(length(key),0) not between 1 and 100 then raise exception 'Invalid item'; end if;
 list:=coalesce(catalog->collection,'[]'::jsonb);
 select x into old from jsonb_array_elements(list) x where x->>'id'=key;
 fresh:=coalesce(old,'{}'::jsonb)||item;
 if not main then
  if collection='events' then
   if old is null or old->>'category' is distinct from mine or removing
    or item-array['id','description','rules','limit','deadline','day','time','venue','mode','prize','coordinators','closed','image','thumbnail','paymentQr','name','fee','feeLabel','min','size']<>'{}'::jsonb
   then raise exception 'Only the main admin can change this'; end if;
   if exists(select from jsonb_each(item-array['limit','closed','paymentQr','fee','min','size']) x where jsonb_typeof(x.value)<>'string' or length(x.value#>>'{}')>3000)
    or coalesce(trim(fresh->>'description'),'')='' or coalesce(trim(fresh->>'rules'),'')='' or coalesce(trim(fresh->>'day'),'')=''
    or (item ? 'closed' and jsonb_typeof(item->'closed')<>'boolean')
   then raise exception 'Check the event details'; end if;
   if (item ? 'name' and length(trim(item->>'name')) not between 1 and 150)
    or (item ? 'feeLabel' and length(trim(item->>'feeLabel')) not between 1 and 150)
   then raise exception 'Check the event name and fee description'; end if;
   -- Whole numbers only. A wrong type here would stop every registration for the event.
   if exists(select from jsonb_each(item) x where x.key in ('fee','min','size')
     and (jsonb_typeof(x.value)<>'number' or x.value#>>'{}' !~ '^[0-9]{1,5}$'))
   then raise exception 'Check the fee and team size'; end if;
   if (item ? 'min' or item ? 'size') and ((fresh->>'min')::int<1
     or ((fresh->>'size')::int>0 and (fresh->>'min')::int>(fresh->>'size')::int))
   then raise exception 'Minimum team size must be from 1 to the maximum team size'; end if;
   -- Only a poster uploaded to this event's own folder, never an outside address.
   if exists(select from (values('image','1920'),('thumbnail','768')) p(field,width) where item ? p.field and not (
     item->>p.field ~ ('^https://[a-z0-9]+[.]supabase[.]co/storage/v1/object/public/ignite-posters/[^/]+/[0-9a-f-]{36}-'||p.width||'[.]jpg$')
     and split_part(item->>p.field,'/',9)=key))
   then raise exception 'Upload the poster again'; end if;
   -- An uploaded PNG or JPEG up to 150 KB, or empty to remove it.
   if item ? 'paymentQr' and (jsonb_typeof(item->'paymentQr')<>'string' or length(item->>'paymentQr')>200100
     or item->>'paymentQr' !~ '^(data:image/(png|jpeg);base64,[A-Za-z0-9+/]+={0,2})?$')
   then raise exception 'Upload the payment QR again'; end if;
  elsif collection='notices' then
   if coalesce(fresh->>'event','') not in (select public.ignite_my_events())
    or (old is not null and coalesce(old->>'event','') not in (select public.ignite_my_events()))
   then raise exception 'Choose one of your club events'; end if;
   if item-array['id','name','description','event','hidden']<>'{}'::jsonb
    or length(fresh->>'name')>300 or length(fresh->>'description')>3000
   then raise exception 'Check the announcement'; end if;
  else raise exception 'Only the main admin can change this'; end if;
 end if;
 if collection='events' and not removing then
  if coalesce(fresh->>'limit','') !~ '^[0-9]{1,6}$' or ((fresh->>'limit')::int>0 and (fresh->>'size')::int>(fresh->>'limit')::int)
  then raise exception 'Check the participant capacity'; end if;
  -- A deadline that is not a date would stop every registration for the event.
  if coalesce(fresh->>'deadline','') !~ '^([0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}(:[0-9]{2})?)?$'
  then raise exception 'Check the deadline'; end if;
  perform nullif(fresh->>'deadline','')::timestamp;
 end if;
 if removing then
  if old is null then raise exception 'Item not found'; end if;
  if (collection='events' and (exists(select from public.ignite_entries where data->>'event'=key)
      or exists(select from public.ignite_staff where data->>'event'=key)))
   or (collection='categories' and (exists(select from jsonb_array_elements(catalog->'events') e where e->>'category'=key)
      or exists(select from public.ignite_club_admins where club=key)))
  then raise exception 'In use. Hide the item instead.'; end if;
  select coalesce(jsonb_agg(x order by n),'[]'::jsonb) into list
   from jsonb_array_elements(list) with ordinality t(x,n) where x->>'id'<>key;
 elsif old is null then
  if coalesce(trim(fresh->>'name'),'')='' then raise exception 'Enter a name'; end if;
  list:=jsonb_build_array(fresh)||list;
 else
  select jsonb_agg(case when x->>'id'=key then fresh else x end order by n) into list
   from jsonb_array_elements(list) with ordinality t(x,n);
 end if;
 update public.ignite_catalog set data=jsonb_set(catalog,array[collection],list) where id=1 returning data into catalog;
 item_club:=case collection when 'events' then fresh->>'category' when 'categories' then key
  else (select e->>'category' from jsonb_array_elements(catalog->'events') e where e->>'id'=fresh->>'event') end;
 perform public.ignite_log(item_club,
  case collection when 'events' then 'Event' when 'categories' then 'Club' else 'Announcement' end
   ||case when removing then ' deleted' when old is null then ' added'
    when collection='events' and item-array['id','closed']='{}'::jsonb and item ? 'closed'
     then case when (item->>'closed')::boolean then ' closed' else ' opened' end
    else ' updated' end,
  concat_ws(' · ',fresh->>'name',case when old is not null and not removing then
   (select string_agg(k,', ' order by k) from jsonb_object_keys(item) k where item->k is distinct from old->k
    and not (collection='events' and item-array['id','closed']='{}'::jsonb)) end));
 return catalog;
end $$;
commit;
