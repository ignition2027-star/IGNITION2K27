begin;
create table public.ignite_catalog(id int primary key check(id=1), data jsonb not null);
insert into public.ignite_catalog values(1,$seed${"events":[{"id":"innovation-arena-0","name":"Prototype Expo","image":"/generated/innovation-arena.webp","description":"Showcase a working prototype.","category":"innovation-arena","day":"07","fee":150,"size":4,"time":"","venue":"","limit":100,"deadline":"","rules":"TBA"},{"id":"skill-forge-1","name":"Precision Build","image":"/generated/skill-forge.webp","description":"Put workshop skills to the test.","category":"skill-forge","day":"07","fee":100,"size":1,"time":"","venue":"","limit":100,"deadline":"","rules":"TBA"},{"id":"robo-rush-2","name":"Obstacle Run","image":"/generated/robo-rush.webp","description":"Build and pilot a robot.","category":"robo-rush","day":"07","fee":150,"size":4,"time":"","venue":"","limit":100,"deadline":"","rules":"TBA"},{"id":"game-grid-3","name":"Arcade Cup","image":"/generated/game-grid.webp","description":"Compete in digital games.","category":"game-grid","day":"08","fee":100,"size":1,"time":"","venue":"","limit":100,"deadline":"","rules":"TBA"},{"id":"idea-pitch-4","name":"Startup Pitch","image":"/generated/idea-pitch.webp","description":"Pitch a solution to a real problem.","category":"idea-pitch","day":"07","fee":150,"size":4,"time":"","venue":"","limit":100,"deadline":"","rules":"TBA"},{"id":"cineverse-5","name":"Short Film","image":"/generated/cineverse.webp","description":"Explore visual storytelling.","category":"cineverse","day":"08","fee":100,"size":4,"time":"","venue":"","limit":100,"deadline":"","rules":"TBA"},{"id":"brain-battle-6","name":"Chess Challenge","image":"/generated/brain-battle.webp","description":"Test logic and strategy.","category":"brain-battle","day":"08","fee":150,"size":1,"time":"","venue":"","limit":100,"deadline":"","rules":"TBA"},{"id":"instant-thrills-7","name":"Speed Trial","image":"/generated/instant-thrills.webp","description":"Race against the clock.","category":"instant-thrills","day":"08","fee":100,"size":1,"time":"","venue":"","limit":100,"deadline":"","rules":"TBA"},{"id":"robo-rush-8","name":"Line Follower","image":"/generated/robo-rush.webp","description":"Build and pilot a robot.","category":"robo-rush","day":"08","fee":150,"size":4,"time":"","venue":"","limit":100,"deadline":"","rules":"TBA"}],"categories":[{"id":"innovation-arena","name":"Innovation Arena","image":"/generated/innovation-arena.webp","description":"Showcase a working prototype."},{"id":"skill-forge","name":"Skill Forge","image":"/generated/skill-forge.webp","description":"Put workshop skills to the test."},{"id":"robo-rush","name":"Robo Rush","image":"/generated/robo-rush.webp","description":"Build and pilot a robot."},{"id":"game-grid","name":"Game Grid","image":"/generated/game-grid.webp","description":"Compete in digital games."},{"id":"idea-pitch","name":"Idea Pitch","image":"/generated/idea-pitch.webp","description":"Pitch a solution to a real problem."},{"id":"cineverse","name":"Cineverse","image":"/generated/cineverse.webp","description":"Explore visual storytelling."},{"id":"brain-battle","name":"Brain Battle","image":"/generated/brain-battle.webp","description":"Test logic and strategy."},{"id":"instant-thrills","name":"Instant Thrills","image":"/generated/instant-thrills.webp","description":"Race against the clock."}],"settings":{"name":"IGNITION 2K27","email":"ignition.mech@anits.edu.in","logo":"/branding/ignition-crimson-transparent.webp","closed":false,"alerts":true},"notices":[{"id":"1","name":"Festival dates","description":"Join us on 7 and 8 January 2027. Event timings are TBA.","event":""}]}$seed$);
create table public.ignite_profiles(owner uuid primary key references auth.users on delete cascade, data jsonb not null);
create table public.ignite_staff(id text primary key, data jsonb not null);
create unique index ignite_staff_email on public.ignite_staff(lower(data->>'email'));
create table public.ignite_entries(
 id text primary key, owner uuid not null default auth.uid() references auth.users on delete cascade,
 data jsonb not null, check ((data->>'id'=id) is true)
);
create unique index ignite_one_registration on public.ignite_entries(owner,(data->>'event'))
 where data->>'status'<>'Cancelled';

alter table public.ignite_catalog enable row level security;
alter table public.ignite_profiles enable row level security;
alter table public.ignite_staff enable row level security;
alter table public.ignite_entries enable row level security;
revoke all on public.ignite_catalog,public.ignite_profiles,public.ignite_staff,public.ignite_entries from anon,authenticated;
grant select on public.ignite_catalog to anon,authenticated;
grant update on public.ignite_catalog to authenticated;
grant select,insert,update on public.ignite_profiles,public.ignite_entries to authenticated;
grant select,insert,update,delete on public.ignite_staff to authenticated;

create function public.ignite_admin() returns boolean language sql stable set search_path='' as $$
 select coalesce(auth.jwt()->'app_metadata'->>'ignite_role'='admin',false)
$$;
create policy catalog_read on public.ignite_catalog for select using(true);
create policy catalog_edit on public.ignite_catalog for update using(public.ignite_admin());
create policy own_profile on public.ignite_profiles for all using(owner=auth.uid()) with check(owner=auth.uid());
create policy manage_staff on public.ignite_staff for all using(public.ignite_admin());
create policy own_assignment on public.ignite_staff for select using(
 lower(data->>'email')=lower(auth.jwt()->>'email') and not coalesce((data->>'inactive')::boolean,false)
);
create function public.ignite_assigned(event_id text) returns boolean language sql stable set search_path='' as $$
 select exists(select from public.ignite_staff where data->>'event'=event_id)
$$;
create policy read_entries on public.ignite_entries for select using(
 owner=auth.uid() or public.ignite_admin() or public.ignite_assigned(data->>'event')
);
create policy register on public.ignite_entries for insert with check(owner=auth.uid());
create policy edit_entries on public.ignite_entries for update using(
 public.ignite_admin() or public.ignite_assigned(data->>'event')
);

create function public.ignite_validate() returns trigger language plpgsql security definer set search_path='' as $$
declare
 catalog jsonb;
 contest jsonb;
 allowed text[] := array['attendance'];
 seats int;
begin
 if tg_op='UPDATE' then
   if new.owner<>old.owner or new.id<>old.id then raise exception 'Immutable registration'; end if;
   if public.ignite_admin() then return new; end if;
   if exists(select from public.ignite_staff where lower(data->>'email')=lower(auth.jwt()->>'email')
       and data->>'event'=old.data->>'event' and (data->>'results')::boolean) then
     allowed:=allowed||array['score','winner','round'];
   end if;
   if new.data-allowed <> old.data-allowed then raise exception 'Restricted registration fields'; end if;
   return new;
 end if;
 select data into catalog from public.ignite_catalog where id=1 for update;
 select e into contest from jsonb_array_elements(catalog->'events') e where e->>'id'=new.data->>'event';
 if contest is null or (catalog->'settings'->>'closed')::boolean or (contest->>'closed')::boolean
    or (contest->>'hidden')::boolean or nullif(contest->>'deadline','')::timestamp <= now() at time zone 'Asia/Kolkata'
    or exists(select from jsonb_array_elements(catalog->'categories') c where c->>'id'=contest->>'category' and (c->>'hidden')::boolean)
 then raise exception 'Event unavailable'; end if;
 seats:=1+jsonb_array_length(new.data->'members');
 if seats is null or seats>(contest->>'size')::int or (seats=1 and (contest->>'size')::int>1)
 then raise exception 'Invalid team size'; end if;
 if seats+(select coalesce(sum(1+jsonb_array_length(data->'members')),0) from public.ignite_entries
 where data->>'event'=contest->>'id' and data->>'status'<>'Cancelled')>(contest->>'limit')::int
 then raise exception 'Event full'; end if;
 new.data:=jsonb_build_object('id',new.id,'email',auth.jwt()->>'email','event',contest->>'id',
 'amount',contest->'fee','paid',false,'status','Pending','date',current_date,'members',new.data->'members',
 'name',new.data->>'name','mobile',new.data->>'mobile','college',new.data->>'college','branch',new.data->>'branch',
 'year',new.data->>'year','team',new.data->>'team','order',new.data->>'order');
 if exists(select from jsonb_array_elements(new.data->'members') x where jsonb_typeof(x)<>'string')
 then raise exception 'Invalid team member'; end if;
 return new;
end $$;
create trigger check_registration before insert or update on public.ignite_entries for each row execute function public.ignite_validate();
create function public.ignite_counts() returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_object_agg(event_id,seats),'{}'::jsonb) from (
 select data->>'event' event_id,sum(1+jsonb_array_length(data->'members')) seats
 from public.ignite_entries where data->>'status'<>'Cancelled' group by 1
 ) totals
$$;
grant execute on function public.ignite_counts() to anon,authenticated;
commit;
