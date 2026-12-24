# Ignite local preview

The local .env.local enables live guest submissions. For an offline preview, set NEXT_PUBLIC_GUEST_REGISTRATION=disabled and restart. The offline build reads src/data/catalog.json and never connects to Supabase. Guest checkout previews a submission without saving participant data. The cart stores event IDs in session storage. Admin login and writes are disabled in preview.

## Rebuild the catalog

Run `python supabase/import_events.py PATH_TO_EVENTS.xlsx` with openpyxl installed. This generates the JSON and the catalog migration locally. Sheet1 contains 27 events run by seven clubs. Merged club cells apply to the rows underneath. Columns J–L are excluded to avoid publishing coordinator contact details. Club illustrations are temporary until posters are supplied.

Review the January 2026 dates for E-Sports and Screening and the December 2026 dates before opening registration. Missing dates and the stray backtick are TBA. PRE means pre-event. Dates are descriptive, not registration deadlines. Capacity is unset. Only the duo and team fees explicitly specify rosters. The Idea Hackathon uses self-declared affiliation. The CAD workshop fee needs manual confirmation, so its amount stays at zero until an admin enters the fee on confirmation.

## Test offline

Install @electric-sql/pglite in a temporary directory with npm, copy test-guest.mjs there and invoke that copy with Node from the repository root. The test creates an in-memory database with simulated Supabase roles and JWT claims, then applies every migration in order. It never uses project credentials.

## Database setup and rollout

1. All three migrations have been applied manually to asvixpzmsddretcetjsi. Public signup is disabled. Do not replay these migrations there. The steps below describe setup on other projects. Back up the catalog and review existing registrations first. The new catalog replaces events and categories while preserving registration rows, settings and notices. Historical event IDs may no longer match.
2. Apply 20261224000200_guests.sql followed by 20261224000300_events.sql. On a fresh database apply all three in sequence.
3. Disable public sign-ups in Supabase Auth. Provision admins through a trusted operator. Existing non-admin accounts retain no access to private data. Coordinator records are directory entries only. Allow the admin recovery redirect /auth/reset on trusted origins.
4. For a verified admin UUID, set the server-managed app metadata as project owner, then sign in again.

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data,'{}'::jsonb) || '{"ignite_role":"admin"}'::jsonb
where id = '<verified user UUID>'::uuid and email_confirmed_at is not null;
```

5. Configure NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY and NEXT_PUBLIC_GUEST_REGISTRATION=enabled before building against the migrated project. Never expose a service role key. Check guest submission, admin sign-in, recovery and exports in staging. The guest RPC accepts pending registrations without email ownership verification. Add abuse protection before a public launch. No payments are collected online.
