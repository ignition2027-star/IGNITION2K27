begin;
create unique index ignite_unique_payment_ref on public.ignite_entries ((data->>'utr')) where data->>'utr' is not null;
create or replace function public.ignite_register(participant jsonb, selections jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
declare
 catalog jsonb;
 item jsonb;
 contest jsonb;
 members jsonb;
 seats int;
 receipt uuid:=gen_random_uuid();
 reg_id text;
 email text:=lower(trim(participant->>'email'));
 price int;
begin
 if jsonb_typeof(participant) is distinct from 'object' or jsonb_typeof(selections) is distinct from 'array'
 or length(participant::text)>2048 or length(selections::text)>64000 then raise exception 'Invalid registration'; end if;
 if exists(select from unnest(array['name','email','mobile','college','branch','year']) k
   where jsonb_typeof(participant->k) is distinct from 'string' or length(trim(participant->>k)) not between 1 and 254)
 or email !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$' or participant->>'mobile' !~ '^[0-9]{10}$'
 or jsonb_array_length(selections) <>1
 or (select count(distinct x->>'event') from jsonb_array_elements(selections) x)<>jsonb_array_length(selections)
 then raise exception 'Invalid registration'; end if;
 select data into strict catalog from public.ignite_catalog where id=1 for update;
 for item in select value from jsonb_array_elements(selections) loop
   select e into contest from jsonb_array_elements(catalog->'events') e where e->>'id'=item->>'event';
   if contest is null or (catalog->'settings'->>'closed')::boolean or (contest->>'closed')::boolean
     or (contest->>'hidden')::boolean or nullif(contest->>'deadline','')::timestamp <= now() at time zone 'Asia/Kolkata'
     or not exists(select from jsonb_array_elements(catalog->'categories') c where c->>'id'=contest->>'category' and not coalesce((c->>'hidden')::boolean,false))
   then raise exception 'Event unavailable'; end if;
   members:=item->'members';
   if jsonb_typeof(members) is distinct from 'array' or exists(select from jsonb_array_elements(members) x
       where jsonb_typeof(x)<>'string' or length(trim(x#>>'{}')) not between 1 and 300)
   then raise exception 'Invalid team'; end if;
   seats:=1+jsonb_array_length(members);
   if ((contest->>'size')::int>0 and seats>(contest->>'size')::int)
      or ((contest->>'size')::int<>1 and (seats<2 or coalesce(length(trim(item->>'team')),0) not between 1 and 150))
   then raise exception 'Invalid team size'; end if;
   if (contest->>'limit')::int>0 and seats+(select coalesce(sum(1+jsonb_array_length(data->'members')),0)
     from public.ignite_entries where data->>'event'=contest->>'id' and data->>'status'<>'Cancelled')>(contest->>'limit')::int
   then raise exception 'Event full'; end if;
   reg_id:='IGN-'||gen_random_uuid();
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
   insert into public.ignite_entries(id,data) values(reg_id,jsonb_build_object(
    'id',reg_id,'order',receipt,'email',email,'event',contest->>'id','name',participant->>'name',
    'mobile',participant->>'mobile','college',participant->>'college','branch',participant->>'branch','year',participant->>'year',
    'members',members,'team',coalesce(item->>'team',''),'amount',price,'utr',case when price>0 then item->>'utr' end,'feeLabel',contest->>'feeLabel',
    'audience',case when contest->>'id'='idea-hackathon' then item->>'audience' end,
    'date',current_date,'status','Pending','paid',false));
 end loop;
 return receipt;
end $$;

-- A paid client must never silently use a pre-UTR registration function.
create function public.ignite_register_paid(participant jsonb,selections jsonb)
returns uuid language sql security invoker set search_path='' as $$
  select public.ignite_register(participant,selections);
$$;
revoke all on function public.ignite_register_paid(jsonb,jsonb) from public;
grant execute on function public.ignite_register_paid(jsonb,jsonb) to anon,authenticated;
commit;
