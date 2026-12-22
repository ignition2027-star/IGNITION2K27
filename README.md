# IGNITION 2K27 · Frontend demonstration

Use Node 22 LTS or newer. Run npm ci --legacy-peer-deps, then npm run dev. Open http://localhost:3000. For a production-style local check run npm run build and npm start. The target domain ignition.anits.edu.in is not configured. Do not deploy the legacy Vite files.

All records are fictional. Use only sample details. Demo password for all roles is ignition27. No email, payment, identity check, official pass or certificate is issued.

| Route | Email | Use |
| --- | --- | --- |
| /auth/login | student@example.test | Student, sample pass DEMO-100 |
| /admin | admin@example.test | Event management, reports and certificates |
| /coordinator | crew@example.test | Prototype Expo attendance and results |

Use the same tab for all roles. On /register select a team and solo event. Continue, enter dummy details, add a teammate as Name member@example.test, review and simulate failure or success. Check /student/pass. Open /coordinator/scanner and enter DEMO-100 or scan the demo QR with a supported camera. Check in once, then verify the duplicate state. In /admin/certificates select the same event and generate a sample certificate for an attendee. Check /student/certificates. Browser printing can save a PDF. Test /maintenance, /denied and an unknown path.

The App Router catch-all dispatches public, auth, checkout and dashboard views from src/app/Site.tsx. src/components contains the forms, screens and ticket. src/data/demo.ts defines the typed model and fixtures. Zustand uses src/services/index.ts for session storage. Closing the tab clears session data. Remember me stores the fictional email in local storage. Uploaded images are data URLs subject to browser storage quotas. All dashboard roles are simulations. Never use this client for real authorization.

## College IT integration

NEXT_PUBLIC_API_BASE_URL is reserved for the future public API address. No secrets go in public environment variables. Replace the mock load/save adapter and selectors with authenticated college endpoints and refactor client-side mutations into server-authorized commands. Implement password reset, coordinator assignments, role checks, capacity and duplicate checks, payment reconciliation, audit logging, server-issued signed tickets, attendance and certificate verification. Replace generated event illustrations and demo content with approved materials. Confirm fees, deadlines, schedules, contacts, policy text and sponsor assets before launch. Camera access needs HTTPS or localhost and browser support. Manual ID entry works without camera access.

Previous Vite code, festival.ts and check-fest.mjs are inactive and unrelated to Next.js. Do not use the old local admin key. No production backend is included.
