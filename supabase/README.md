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

## Main admin and club admins

Run 20261225000700_club_admins.sql once, **before** deploying the version of the site that needs it. The site deployed before it keeps working after the migration. The new site cannot open any dashboard, the main admin's included, until it is applied.

Then run 20261226000800_club_open_close.sql once. It lets club admins open and close registration for their own events. Until it is applied, that button works only for the main admin.

Then run 20261226000900_team_minimum.sql once, **before** deploying the version of the site that offers a minimum team size. It lets an event accept one person or require a full team. Events without a minimum keep the earlier rule.

Then run 20261226001000_club_posters.sql once, **before** deploying the version of the site that uploads posters. It creates the public `ignite-posters` bucket and lets club admins change the posters of their own events. Uploads from the dashboard fail until it is applied, for the main admin too.

Then run 20261226001100_reuse_cancelled_utr.sql once. It lets a student register again with the same UTR after their earlier registration is cancelled. The site works with or without it.

Then run 20261226001200_club_payment_qr.sql once, **before** deploying the version of the site that shows the payment QR field to club admins. Until it is applied, saving a QR works only for the main admin.

Then run 20261226001300_club_event_details.sql once, **before** deploying the version of the site that lets club admins edit names, fees and team sizes. Until it is applied, club admins cannot save those fields.

Run 20261230001400_club_rule_books.sql once to enable rule books. Under Events → Edit, Cyborg & e-Yantra admins and the main admin can publish one public PDF up to 5 MB per existing Cyborg & e-Yantra event. Publishing is independent of the event form. Replacing or removing a link leaves previous files available at their original public addresses in `ignite-rule-books`. Only upload material intended for public distribution.

Run 20270102001500_payment_screenshots.sql once, **before** deploying the version of the site that asks for a payment screenshot. Paid registrations then need a screenshot of the UPI payment, kept in the private `ignite-payment-proofs` bucket. Only the main admin and the event's club admins can open it, from the registration in the dashboard.

- The main admin is the account with `ignite_role = admin` (step 4 above). It sees every club and gives, pauses or removes access under Club admins in the dashboard.
- A club admin is a login whose confirmed email is listed under Club admins. Create the login in Supabase (Authentication, Users, Add user, Auto Confirm User). Public sign-up stays disabled. Access changes apply to the next request, with no new sign-in.
- Club admins read only their own club's registrations. They confirm payments, check students in, enter results, create certificates, open or close registration for their events, edit their event details including name, fee, team size, poster and payment QR and post announcements for their events.
- Only the main admin closes registration for the whole festival, adds, hides and deletes events, and sets clubs and settings.

These limits are enforced in the database, not only in the dashboard. `test-clubs.mjs` checks them; run it the same way as test-guest.mjs. Every change is listed under Activity.
