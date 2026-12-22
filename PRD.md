# IGNITION 2K27 — Product requirements document

**Version 1.0 · Draft for ANITS review · Frontend demonstration**

| Festival | Details |
| --- | --- |
| Dates | 7–8 January 2027, India Standard Time |
| Organizer | Department of Mechanical Engineering, Anil Neerukonda Institute of Technology and Sciences |
| Parent festival | PRAGNOTSAV |
| Contact | ignition.mech@anits.edu.in · @ignition_2k27 |
| Target domain | ignition.anits.edu.in, pending college IT configuration |

## Product goal

A visiting student should be able to find a suitable event, understand the participation requirements, register alone or with a team, and retrieve a pass on a phone. Organizers should be able to run the same event from publication through attendance, results and certificates without maintaining separate lists.

This document defines acceptance requirements. It does not certify that every screen has passed testing.

## Release boundary

**Phase 1 — frontend demo.** Use fictional participants and clearly marked sample events, prices and transactions. Keep changes in the current browser tab. Allow only a fictional email to be remembered across sessions. Use a single tab when demonstrating different roles. No real credentials, payment details, emails, database writes or valid admission documents.

**Phase 2 — college release.** ANITS owns authentication, participant records, permissions, payment reconciliation, ticket issuance, attendance, certificate verification and deployment. Public launch depends on the approvals below. Supabase and Firebase provisioning are outside this project.

## Users and permissions

| Role | Primary job | Boundary for production |
| --- | --- | --- |
| Visitor | Discover events, plan a visit, contact organizers | Published information only |
| Student | Register, manage teams, retrieve payment records, passes and certificates | Own records and authorized team information |
| Coordinator | Verify entry and record scores | Assigned events and granted actions only |
| Administrator | Manage the catalogue, registrations, staff, communications and reports | College-issued permissions with an audit trail |

## Required journeys and screens

| Screens | Requirements | Acceptance scenario |
| --- | --- | --- |
| 01–02 · Splash and home | Skippable reveal, approved logos, lion, date, register and explore actions, live countdown, introduction, featured categories, highlights, partners, FAQs and footer | Skip lands on home. Countdown never turns negative. Both actions work at mobile width. |
| 03–05 · Discovery | Search, category filters, sorting, multi-event categories, deep links, poster, club, format, eligibility, team limits, fee, schedule, judging, prizes, rules and contact | Open Robo Rush, choose one event, refresh its URL and see the same event. Hidden records stay out of public results. Closed events explain why registration is unavailable. |
| 06 · Schedule | Day tabs for 7 and 8 January, category filter, chronological list, venue and event links | Filters compose. Unscheduled events show TBA after timed entries. Empty results offer a reset. |
| 07–09 · About, contact and sponsors | Festival goals, ANITS, department, PRAGNOTSAV, approved photography and committee, contact form, FAQ and sponsor enquiry | Clearly mark unsent demo enquiries. Keep title, associate, co-sponsor and supporting slots unfilled until confirmed. |
| 10–13 · Student access | Login, signup, password visibility, remember email, forgot/reset simulation, strength feedback and terms | Invalid email, mobile, mismatched passwords and missing consent block submission. No password is persisted. |
| 14–18 · Registration | Filter and select multiple events. Collect fictional name, email, mobile, college, branch and year. Show team name, leader and editable members only for team events. Review, edit, remove and accept terms. | A mixed cart requires separate rosters. Leader counts toward size. Reject duplicate members, duplicate registrations, closed entries and excess capacity. Recalculate the total after removal. |
| 19–21 · Demo payment | UPI, card and net banking choices, order ID, fee summary, progress, failure, retry, support and success | Failure produces no usable pass. Retry produces one successful order and one registration ID per selected event. No payment credential fields. |
| 22–28 · Student dashboard | Summary, schedule, announcements, events, teams, history, receipts, digital passes, participation and winner certificates, profile and preferences | Print or download a clearly watermarked demo QR pass. Pending certificates remain unavailable. Logout returns to public navigation. |
| 29–32 · Admin access and catalogue | Login, denied state, dashboard, category and event creation, editing, image selection, visibility, limits, deadline, rules, fee, schedule and publication | Published edits reach the public catalogue. Reject invalid limits. Confirm deletion and protect referenced records. |
| 33–36 · Operations | Searchable, sortable and paginated registration, participant, transaction and team directories. Filter by event, college, payment and status. Export filtered CSV. | Review a roster and update registration status independently of payment. Failed payments are excluded from revenue. No refunds or manual payment changes. |
| 37–41 · Administration | Assign coordinators, manage permissions, publish targeted announcements, preview certificates, report participation, revenue, trends and attendance, configure branding and registration | Event announcements reach the intended audience. Attendance gates participation certificates. Winner certificates also require an approved result. Report totals reconcile with source rows. |
| 42–46 · Coordinator | Login, assigned schedule and counts, camera preview, manual registration ID, verification, attendance history, rounds, scoring, ranking and result preview | A valid assigned pass shows participant details before confirmation. Unknown, cancelled, unpaid, duplicate or unassigned passes cannot increment attendance. Camera denial leaves manual entry usable. |
| 47–50 · System states | 404, maintenance, denied, loading, empty, offline, validation, success, confirmation and disabled states | Every blocking state explains the next action. Retry preserves valid input and avoids duplicate submissions. |

## Content and business rules

Use the eight supplied categories — Innovation Arena, Skill Forge, Robo Rush, Game Grid, Idea Pitch, Cineverse, Brain Battle and Instant Thrills. Each supports multiple individual events. Example names and fees belong to the demo only. Show TBA for unconfirmed official information.

The demo charges once per selected event in INR. The college must confirm whether official fees apply per team or per participant. Capacity counts people including leaders. A payment attempt and a registration have separate statuses. A successful retry must not double-count participants or revenue. Count unique students by participant ID, registrations by event entry and attendance by verified check-in.

## Visual and accessibility requirements

Use the supplied metallic emblem, mechanical navbar logo, PRAGNOTSAV diya and red-gold lion. Keep the deep burgundy background, restrained gold lighting, angular red actions, Rajdhani headings and Inter body. Preserve clear space between artwork and text. Use quieter surfaces in operational dashboards.

Test at 360, 390, 768, 1024 and 1440 CSS pixels. Require no page-wide horizontal overflow, usable keyboard navigation, visible focus, text labels for statuses, readable contrast, reduced motion, collapsible menus, touch-friendly controls and local scrolling for wide tables. Pass printing must exclude navigation and unrelated records.

## Technical handover

Next.js App Router, TypeScript, Tailwind CSS, GSAP, Lucide, Recharts, React Hook Form, Zod and Zustand. See [setup and demo accounts](README.md), [typed fixtures](src/data/demo.ts), [services](src/services/index.ts), [state](src/stores/festival.ts) and [environment template](.env.example).

College IT should replace session-based mock operations with authenticated APIs for accounts, categories, events, participants, teams, registrations, payments, tickets, attendance, certificates, announcements and analytics. Use stable IDs, explicit IST display, server-side validation and atomic capacity checks. Verify payment callbacks, reject repeat check-ins and restrict exports. Keep secrets server-side. Treat frontend role selection as a demonstration only.

## Acceptance and launch gates

1. **Frontend team** — exercise all journeys on desktop and mobile, including payment failure, keyboard-only checkout, empty results, camera denial, duplicate check-in and PDF output. Record defects and retest before sign-off.
2. **Festival committee** — approve event data, eligibility, fee basis, capacity, team limits, deadlines, timetable, venue, judges, tie rules, prizes, certificate criteria, sponsors, photographs and contacts.
3. **College administration** — approve terms, privacy notice, retention schedule, support process, payment and refund policy.
4. **College IT** — validate role isolation, concurrent registration, payment reconciliation, pass verification, audit logs, backups, recovery, HTTPS and domain configuration in staging.

Launch requires all four approvals, zero duplicate successful registrations in retry tests, zero unauthorized check-ins in access tests and matching ledger and report totals. After launch, track registration completion, payment failures, check-in time and support requests. Agree numerical service targets with ANITS before rollout.
