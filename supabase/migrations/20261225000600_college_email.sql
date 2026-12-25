-- Only new registrations are checked. Existing passes remain valid.
create function public.ignite_check_college_email()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.data->>'college' ~* '\manits\M|anil[[:space:]]+neerukonda[[:space:]]+institute'
     and coalesce(trim(new.data->>'email'),'') !~* '^[^@[:space:]]+@anits[.]edu[.]in$' then
    raise exception 'Use your ANITS college email';
  end if;
  return new;
end;
$$;
revoke all on function public.ignite_check_college_email() from public;
create trigger ignite_college_email before insert on public.ignite_entries
for each row execute function public.ignite_check_college_email();
