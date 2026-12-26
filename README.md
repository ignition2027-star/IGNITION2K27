# IGNITION 2K27

Event site and registration for the ANITS Mechanical Engineering festival, 7–8 January 2027. Built with Next.js, Zustand and Supabase.

## Run it

Use Node 22 LTS or newer.

1. Run `npm ci --legacy-peer-deps`.
2. Copy `.env.example` to `.env.local` and fill it in. With `NEXT_PUBLIC_GUEST_REGISTRATION=enabled` the site reads and writes the **live** Supabase project, so test registrations are real records. Set it to `disabled` for an offline preview that saves nothing.
3. Run `npm run dev` and open http://localhost:3000. For a production check run `npm run build` and `npm start`.

## How registration works

1. A student picks one event, enters their details and, for team events, the team members. No account is needed.
2. For a paid event the student scans the event's UPI QR, pays, and submits the 12-digit reference (UTR).
3. An administrator opens `/admin/registrations`, checks the UTR against the receiving account and sets the status to Confirmed.
4. Every student gets a digital pass with a QR right after submitting, at `/pass/<receipt>`. Free events are confirmed at once. Paid events and the Idea Hackathon show as pending until an administrator confirms them; the link and QR stay the same.
5. `/pass` lists the passes registered on that device. If a student loses the link, use **Copy pass link** or **Email pass link** in `/admin/registrations`.
6. At the gate, `/admin/scanner` reads the QR or accepts the typed pass ID (`IGN-` and 8 characters) and refuses pending or cancelled passes. Camera scanning needs a browser with `BarcodeDetector`, such as Chrome on Android. On other devices type the ID.

The same email or mobile number can register only once for an event. Submitting again after a lost connection never creates a second registration.

A paid event stays closed to students until the main admin or its club admin uploads its payment QR in `/admin/events`. The dashboard lists how many are missing.

## Code map

- `src/app/Site.tsx` picks the screen for each path.
- `src/components` holds the public pages, checkout and admin desk.
- `src/stores/festival.ts` loads and saves data through Supabase.
- `src/data/catalog.json` is the bundled event list used offline and before the live list loads.
- `supabase` holds the migrations, database test and rollout notes. See [supabase/README.md](supabase/README.md).

`src/App.tsx`, `src/main.tsx`, `festival.ts`, `check-fest.mjs` and the Vite config belong to an earlier version. Next.js does not use them.
