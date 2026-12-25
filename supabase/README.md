# Ignite local preview

The local .env.local enables live guest submissions. For an offline preview, set NEXT_PUBLIC_GUEST_REGISTRATION=disabled and restart. The offline build reads src/data/catalog.json and never connects to Supabase. Guest checkout previews a submission without saving participant data. The cart stores event IDs in session storage. Admin login and writes are disabled in preview.

## Rebuild the catalog

Run `python supabase/import_events.py PATH_TO_EVENTS.xlsx` with openpyxl installed. This generates the JSON and the catalog migration locally. Sheet1 contains 27 events run by seven clubs. Merged club cells apply to the rows underneath. Columns J–L are excluded to avoid publishing coordinator contact details. Club illustrations are temporary until posters are supplied.

Review the January 2026 dates for E-Sports and Screening and the December 2026 dates before opening registration. Missing dates and the stray backtick are TBA. PRE means pre-event. Dates are descriptive, not registration deadlines. Capacity is unset. Only the duo and team fees explicitly specify rosters. The Idea Hackathon uses self-declared affiliation. The CAD workshop fee needs manual confirmation, so its amount stays at zero until an admin enters the fee on confirmation.

## Test offline

Install @electric-sql/pglite in a temporary directory with npm, copy test-guest.mjs there and invoke that copy with Node from the repository root. The test creates an in-memory database with simulated Supabase roles and JWT claims, then applies every migration in order. It never uses project credentials.

## Database setup and rollout

1. The first three migrations have been applied manually to asvixpzmsddretcetjsi. It is not confirmed whether 20261224000400_single_registration.sql was applied there. Either way, run 20261225000500_digital_pass.sql once, **before** deploying this version of the site: it includes everything from 000400 and adds the functions behind digital passes. Until it is applied, the new site pauses registration. The currently deployed site keeps working after it is applied. Public signup is disabled. Do not replay applied migrations there. The steps below describe setup on other projects. Back up the catalog and review existing registrations first. The new catalog replaces events and categories while preserving registration rows, settings and notices. Historical event IDs may no longer match.
2. Apply 20261224000200_guests.sql, 20261224000300_events.sql 20261224000400_single_registration.sql and 20261225000500_digital_pass.sql in that order. On a fresh database apply all five in sequence.
3. Disable public sign-ups in Supabase Auth. Provision admins through a trusted operator. Existing non-admin accounts retain no access to private data. Coordinator records are directory entries only. Allow the admin recovery redirect /auth/reset on trusted origins.
4. For a verified admin UUID, set the server-managed app metadata as project owner, then sign in again.

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data,'{}'::jsonb) || '{"ignite_role":"admin"}'::jsonb
where id = '<verified user UUID>'::uuid and email_confirmed_at is not null;
```

5. Configure NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY and NEXT_PUBLIC_GUEST_REGISTRATION=enabled before building against the migrated project. Never expose a service role key. Check guest submission, admin sign-in, recovery and exports in staging. The guest RPC accepts registrations without email ownership verification, and confirms free events at once. Add abuse protection before a public launch. Paid events collect money by UPI outside the site: upload a payment QR on each paid event, then check the UTR in the receiving account before confirming.
