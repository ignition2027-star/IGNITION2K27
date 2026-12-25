begin;
-- One main admin (app_metadata.ignite_role = admin) and club admins who reach only their own club.
-- Access is matched to a confirmed login email, so it can be given, paused or removed at once.
create table public.ignite_club_admins(
 email text primary key check(email=lower(trim(email)) and email ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'),
 name text not null check(length(trim(name)) between 1 and 150),
 club text not null,
 active boolean not null default true
);
create table public.ignite_activity(
 id bigint generated always as identity primary key,
 at timestamptz not null default now(),
 actor text not null,
 club text,
 action text not null,
 detail text not null default ''
);
create index ignite_activity_club on public.ignite_activity(club,id desc);
-- No policies: both tables are reachable only through the functions below.
alter table public.ignite_club_admins enable row level security;
alter table public.ignite_activity enable row level security;
revoke all on public.ignite_club_admins,public.ignite_activity from public,anon,authenticated;

create function public.ignite_club() returns text
language sql stable security definer set search_path='' as $$
 select a.club from public.ignite_club_admins a join auth.users u on lower(u.email)=a.email
 where u.id=auth.uid() and u.email_confirmed_at is not null and a.active
$$;
create function public.ignite_my_events() returns setof text
language sql stable security definer set search_path='' as $$
 select e->>'id' from public.ignite_catalog c, jsonb_array_elements(c.data->'events') e
 where c.id=1 and e->>'category'=(select public.ignite_club())
$$;
create policy club_reads on public.ignite_entries for select to authenticated
 using(data->>'event'=any(array(select public.ignite_my_events())));

create function public.ignite_log(club text, action text, detail text) returns void
language sql security definer set search_path='' as $$
 insert into public.ignite_activity(actor,club,action,detail)
 values(coalesce(auth.jwt()->>'email','Main admin'),club,action,left(coalesce(detail,''),500))
$$;

-- What the signed-in person may see. A null role means no dashboard access.
create function public.ignite_dashboard() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare mine text:=public.ignite_club();
begin
 if public.ignite_admin() then
  return jsonb_build_object('role','admin','club','',
   'access',(select coalesce(jsonb_agg(jsonb_build_object('email',a.email,'name',a.name,'club',a.club,'active',a.active,
     'login',u.id is not null,'lastSignIn',u.last_sign_in_at) order by a.name),'[]'::jsonb)
     from public.ignite_club_admins a left join auth.users u on lower(u.email)=a.email and u.email_confirmed_at is not null),
   'activity',(select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) from
     (select * from public.ignite_activity order by id desc limit 200) x));
 elsif mine is not null then
  return jsonb_build_object('role','club','club',mine,'access','[]'::jsonb,
   'activity',(select coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) from
     (select * from public.ignite_activity a where a.club=mine order by id desc limit 200) x));
 end if;
 return jsonb_build_object('role',null);
end $$;

-- Changes only the sent fields on the latest row, so two admins never undo each other's work.
create function public.ignite_update_entry(entry text, patch jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 old jsonb;
 fresh jsonb;
 contest jsonb;
 action text;
begin
 select data into old from public.ignite_entries where id=entry for update;
 if old is null or not (public.ignite_admin() or old->>'event' in (select public.ignite_my_events()))
 then raise exception 'Registration not found'; end if;
 if jsonb_typeof(patch) is distinct from 'object' or patch='{}'::jsonb
  or patch-array['status','amount','attendance','score','round','winner','certificate']<>'{}'::jsonb
 then raise exception 'Restricted registration fields'; end if;
 select e into contest from public.ignite_catalog c, jsonb_array_elements(c.data->'events') e
  where c.id=1 and e->>'id'=old->>'event';
 fresh:=old;
 if patch ? 'amount' then
  -- The CAD Workshop fee is entered while confirming. Every other amount is fixed at registration.
  if old->>'event'<>'cad-workshop' or (old->>'amount')::numeric<>0 or patch->>'status' is distinct from 'Confirmed'
   or coalesce(patch->>'amount','') !~ '^[1-9][0-9]{0,4}$'
  then raise exception 'The amount cannot be changed'; end if;
  fresh:=fresh||jsonb_build_object('amount',(patch->>'amount')::int);
 end if;
 if patch ? 'status' then
  if coalesce(patch->>'status','') not in ('Confirmed','Pending','Cancelled') then raise exception 'Invalid status'; end if;
  fresh:=fresh||jsonb_build_object('status',patch->>'status','paid',patch->>'status'='Confirmed');
  action:='Registration '||lower(patch->>'status');
 end if;
 if patch ? 'attendance' then
  if patch->'attendance'='null'::jsonb then
   fresh:=fresh-'attendance'-'certificate';
   action:='Check-in undone';
  else
   if fresh->>'status'<>'Confirmed' or not (fresh->>'paid')::boolean then raise exception 'Confirm the registration first'; end if;
   if coalesce(old->>'attendance','')<>'' then raise exception 'Already checked in at %',old->>'attendance'; end if;
   fresh:=fresh||jsonb_build_object('attendance',to_char(now() at time zone 'Asia/Kolkata','DD Mon YYYY, HH12:MI AM'));
   action:='Checked in';
  end if;
 end if;
 if patch ? 'score' or patch ? 'round' or patch ? 'winner' then
  if jsonb_typeof(coalesce(patch->'score','0'::jsonb))<>'number' or jsonb_typeof(coalesce(patch->'winner','false'::jsonb))<>'boolean'
   or jsonb_typeof(coalesce(patch->'round','""'::jsonb))<>'string' or length(patch->>'round')>150
  then raise exception 'Invalid result'; end if;
  fresh:=fresh||(patch-array['status','amount','attendance','certificate']);
  action:='Result saved';
 end if;
 if patch ? 'certificate' then
  if coalesce(patch->>'certificate','') not in ('Participation','Winner') or coalesce(fresh->>'attendance','')=''
   or (patch->>'certificate'='Winner' and not coalesce((fresh->>'winner')::boolean,false))
  then raise exception 'Certificate is not available'; end if;
  fresh:=fresh||jsonb_build_object('certificate',patch->>'certificate');
  action:=(patch->>'certificate')||' certificate created';
 end if;
 update public.ignite_entries set data=fresh where id=entry;
 perform public.ignite_log(contest->>'category',action,concat_ws(' · ',fresh->>'name',contest->>'name',entry));
 return fresh;
end $$;

-- Adds, edits or removes one catalog item. Club admins may edit their event details and their own announcements.
-- Fees, payment QR, names, posters, visibility and opening registration stay with the main admin.
create function public.ignite_save_item(collection text, item jsonb, removing boolean default false) returns jsonb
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
    or item-array['id','description','rules','limit','deadline','day','time','venue','mode','prize','coordinators']<>'{}'::jsonb
   then raise exception 'Only the main admin can change this'; end if;
   if exists(select from jsonb_each(item-'limit') x where jsonb_typeof(x.value)<>'string' or length(x.value#>>'{}')>3000)
    or coalesce(trim(fresh->>'description'),'')='' or coalesce(trim(fresh->>'rules'),'')='' or coalesce(trim(fresh->>'day'),'')=''
   then raise exception 'Check the event details'; end if;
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
   ||case when removing then ' deleted' when old is null then ' added' else ' updated' end,
  concat_ws(' · ',fresh->>'name',case when old is not null and not removing then
   (select string_agg(k,', ' order by k) from jsonb_object_keys(item) k where item->k is distinct from old->k) end));
 return catalog;
end $$;

create function public.ignite_set_club_admin(admin_email text, admin_name text, admin_club text, enabled boolean) returns jsonb
language plpgsql security definer set search_path='' as $$
declare clean text:=lower(trim(admin_email));
begin
 if not public.ignite_admin() then raise exception 'Only the main admin can change this'; end if;
 if not exists(select from public.ignite_catalog c, jsonb_array_elements(c.data->'categories') x where c.id=1 and x->>'id'=admin_club)
 then raise exception 'Choose a club'; end if;
 if coalesce(clean,'') !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$' or length(clean)>254
  or coalesce(length(trim(admin_name)),0) not between 1 and 150 or enabled is null
 then raise exception 'Check the name and email'; end if;
 insert into public.ignite_club_admins values(clean,trim(admin_name),admin_club,enabled)
 on conflict(email) do update set name=excluded.name,club=excluded.club,active=excluded.active;
 perform public.ignite_log(admin_club,case when enabled then 'Club admin access given' else 'Club admin access paused' end,clean);
 return public.ignite_dashboard();
end $$;
create function public.ignite_remove_club_admin(admin_email text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare gone text;
begin
 if not public.ignite_admin() then raise exception 'Only the main admin can change this'; end if;
 delete from public.ignite_club_admins where email=lower(trim(admin_email)) returning club into gone;
 if gone is null then raise exception 'Club admin not found'; end if;
 perform public.ignite_log(gone,'Club admin access removed',lower(trim(admin_email)));
 return public.ignite_dashboard();
end $$;

-- Supabase grants new functions to every visitor by default, so remove that first.
revoke all on function public.ignite_club(),public.ignite_my_events(),public.ignite_log(text,text,text),public.ignite_dashboard(),
 public.ignite_update_entry(text,jsonb),public.ignite_save_item(text,jsonb,boolean),
 public.ignite_set_club_admin(text,text,text,boolean),public.ignite_remove_club_admin(text) from public,anon,authenticated;
grant execute on function public.ignite_my_events(),public.ignite_dashboard(),
 public.ignite_update_entry(text,jsonb),public.ignite_save_item(text,jsonb,boolean),
 public.ignite_set_club_admin(text,text,text,boolean),public.ignite_remove_club_admin(text) to authenticated;
commit;
