# Dr. Abhhimanyu's Family Care Clinic — Appointment Booking

A clean, calm, mobile-first hospital appointment booking website built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**.

The UI is Next.js on Vercel. Booking submissions go through server API routes (`/api/book`), which save the booking to SQLite (hosted with Turso/libSQL in production), start an OmniDimension confirmation call, and email the clinic through Resend. A separate `/api/call-result` webhook receives OmniDimension's post-call data and stores the recording, transcript, and outcome against the booking. `/dashboard` shows bookings and call logs behind Basic Auth.

## Pages

- **Home** — hero with a prominent booking button and large headline, plus general physician details, clinic details, a doctor preview, how booking works, and a call-to-action band.
- **Doctors** — Dr. Abhhimanyu Singh, General Physician, with a booking link that preselects him (`/book?doctor=dr-abhhimanyu-singh`).
- **Book Appointment** — collects patient name, phone, doctor, date, time, and reason for visit (plus optional notes). Includes client-side validation, a live summary sidebar, before-you-visit guidance, and a confirmation screen with a reference number.
- **Contact** — emergency guidance, phone/email/address/hours, what to expect, and a validated contact form.
- **Dashboard** — `/dashboard`, Basic Auth, recent bookings with call outcomes, recordings, transcripts, and database counts.
- **Admin** — `/admin`, password-protected booking management with per-row status updates.
- **404** — custom not-found page.

## Tech stack

- Next.js 16 (App Router, Turbopack), React 19, TypeScript
- Tailwind CSS 4 (`@tailwindcss/postcss`)
- `@libsql/client` + SQLite (local file in development, Turso in production)
- Resend API + OmniDimension API
- Next.js API routes for `/api/book` and `/api/call-result`
- `proxy.ts` for dashboard Basic Auth

## Run locally

Requirements: Node 20.9+ (tested on Node 26), npm.

```bash
cd hospital-booking
npm install
# fill .env first — see "Environment variables" below
npm start
```

`npm start` builds the app and starts Next at http://localhost:3000. The app serves the UI and both API routes on the same origin.

To rebuild only:

```bash
npm run build
```

Local data is stored in `data/bookings.db` (SQLite). For production, set `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` so the same code uses Turso instead of the local file.

## How the booking flow works

When the booking form is submitted, `POST /api/book` runs three steps:

1. **Save** the booking to SQLite (`bookings` table) with a UUID and a `CC-XXXXXX` reference.
2. **Call** OmniDimension `POST /api/v1/calls/dispatch` to the patient's E.164 phone number using `OMNIDIM_AGENT_ID`.
3. **Email** the clinic at `MY_EMAIL` through Resend with the booking details.

The route validates the data again (name, phone, doctor, future date, time, reason). It returns JSON like:

```json
{
  "ok": true,
  "reference": "CC-51C8C9",
  "message": "Thanks, Route. Your booking is saved...",
  "call": { "status": "dispatched", "requestId": 13170252 },
  "email": { "status": "sent", "id": "..." }
}
```

If the call or email fails, the booking is still saved and the form shows a **Partial confirmation** warning with the failure and the clinic phone number. The form never pretends a booking was confirmed when a step failed.

Request body:

```json
{
  "name": "Ravi Kumar",
  "phone": "9876543210",
  "doctor": "dr-abhhimanyu-singh",
  "date": "2026-12-28",
  "time": "09:00",
  "reason": "General check-up",
  "notes": "Optional notes"
}
```

## Call-result webhook

`POST /api/call-result` receives OmniDimension's post-call webhook. It:

1. Verifies `OMNIDIM_WEBHOOK_SECRET` when configured (header `x-omnidim-secret`, `x-webhook-secret`, or `?secret`).
2. Matches the booking by `call_request_id`, then `reference`, then phone (latest 50 bookings).
3. Inserts a `call_logs` row with `recording_url`, `transcript`, `outcome`, and the call request ID.
4. Updates the booking `status` (`confirmed`, `reschedule_requested`, `no_answer`, or `completed`).
5. Emails `MY_EMAIL` with the patient details and recording link.

It is duplicate-safe: a repeated webhook with the same call request ID returns `{ "ok": true, "duplicate": true }` without inserting a second log. An unknown call returns 404.

In OmniDimension, add the post-call webhook for the confirmation agent (296142) to:

```
https://YOUR_VERCEL_DOMAIN/api/call-result
```

Send the `OMNIDIM_WEBHOOK_SECRET` value as the `x-omnidim-secret` header (or use the query `?secret=`).

The route accepts flexible field names (`call_request_id`/`request_id`/`call_id`, `recording_url`/`recording`, `transcript`/`call_conversation`, `outcome`/`call_status`/`status`) so it can adapt to OmniDimension's payload shape.

## Database schema

The requested Postgres DDL uses `gen_random_uuid()` and `timestamptz`. SQLite does not have those, so the app uses UUIDs generated in the application and UTC text timestamps. The tables are:

```sql
CREATE TABLE bookings (
  id TEXT PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  doctor TEXT NOT NULL,
  appointment_date TEXT NOT NULL,
  appointment_time TEXT NOT NULL,
  reason TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending',
  call_request_id TEXT,
  call_status TEXT NOT NULL DEFAULT 'pending',
  email_status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE call_logs (
  id TEXT PRIMARY KEY,
  booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  call_request_id TEXT,
  recording_url TEXT,
  transcript TEXT,
  outcome TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
```

Indexes are created on `call_logs(booking_id)`, `call_logs(call_request_id)`, `bookings(phone)`, and `bookings(call_request_id)`.

If you later move to Postgres, your original DDL maps closely; generate UUIDs in the app or keep `gen_random_uuid()` and use `timestamptz`.

## Environment variables

Create `.env` (gitignored) with:

```
OMNIDIM_API_KEY=...              # OmniDimension Bearer API key
OMNIDIM_AGENT_ID=...             # numeric confirmation agent ID (296142)
RESEND_API_KEY=...               # Resend API key (re_...)
RESEND_FROM_EMAIL=...            # sender, e.g. onboarding@resend.dev in test mode
MY_EMAIL=...                     # inbox that receives booking/call notifications
ADMIN_USER=...                   # dashboard username
ADMIN_PASSWORD=...               # dashboard password
OMNIDIM_WEBHOOK_SECRET=...       # shared secret for /api/call-result
TURSO_DATABASE_URL=...           # production Turso/libSQL URL (leave blank locally)
TURSO_AUTH_TOKEN=...             # production Turso auth token (leave blank locally)
DATABASE_PATH=data/bookings.db   # local SQLite file
PORT=3000                        # local only
```

`.env.example` contains the same names with blank values. Do not commit real keys. Keys shared in chat to create this project should be rotated if that chat is shared.

## Dashboard

Open `/dashboard` and sign in with `ADMIN_USER` / `ADMIN_PASSWORD` (HTTP Basic Auth). It shows:

- counts for bookings, confirmed, reschedules, and no answers
- the latest 200 bookings with patient/contact, appointment, doctor/reason/notes, status, call status/email status, call request ID, outcome, recording link, and transcript
- table row counts for `bookings` and `call_logs`
- the webhook endpoint and matching notes

The dashboard is server-rendered and queries SQLite/Turso directly. It is protected by `proxy.ts`, not by a client-side check. If `ADMIN_USER`/`ADMIN_PASSWORD` are unset, the dashboard returns 401.

## Admin page (`/admin`)

`/admin` uses the same `ADMIN_USER` / `ADMIN_PASSWORD` values from `.env`/Vercel. Open `/admin` and sign in; the login form posts to `/api/admin/login`, which creates an HttpOnly, SameSite=Lax session cookie signed with HMAC-SHA256 and valid for 8 hours. Logout clears the cookie. The page is force-dynamic and shows every booking, its current status, the latest linked call outcome/recording/transcript, and a status selector for each row. Choosing a status and pressing Update posts to `/api/admin/bookings/[id]/status`, which checks the session and re-renders `/admin`. `/dashboard` remains separately protected by HTTP Basic Auth via `proxy.ts`.

On Vercel the cookie is Secure automatically. For another HTTPS host, set `ADMIN_COOKIE_SECURE=true`; local `npm start` on `http://localhost` works without it.

The admin page reads the same SQLite/Turso database and uses the latest call log per booking. Statuses are `pending`, `confirmed`, `reschedule_requested`, `no_answer`, `cancelled`, and `completed`; an update writes only `bookings.status`.

## Deploy to Vercel

1. Push the project to Git (or import the folder) and create a Vercel project.
2. Framework: Next.js (auto-detected). Build command: `npm run build`. No static export: `next.config.mjs` intentionally does not set `output: "export"` because the app needs API routes.
3. Add the environment variables above for **Production** and **Preview** (at minimum `OMNIDIM_API_KEY`, `OMNIDIM_AGENT_ID`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `MY_EMAIL`, `ADMIN_USER`, `ADMIN_PASSWORD`, `OMNIDIM_WEBHOOK_SECRET`, `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`).
4. Create a Turso/libSQL database and set its URL/auth token. Do not point Vercel at a local `data/bookings.db`; serverless files are ephemeral.
5. Deploy. Then add the `/api/call-result` webhook in OmniDimension for agent 296142, using the live domain.
6. Open `/dashboard` and sign in. Submit a test booking, then send a test webhook or let the real call finish to confirm the row and call log appear.

Vercel's serverless functions are stateless; Turso provides the persistent SQLite data. The rate limit in `/api/book` is in-memory per function instance, so it is a best-effort abuse guard, not a global limit. For production, add a shared rate limiter (e.g. Upstash Redis) if traffic is significant.

## Project structure

```
hospital-booking/
├── app/
│   ├── layout.tsx
│   ├── page.tsx                 # Home
│   ├── globals.css
│   ├── not-found.tsx
│   ├── doctors/page.tsx
│   ├── book/page.tsx
│   ├── contact/page.tsx
│   ├── dashboard/page.tsx       # protected dashboard (server component)
│   ├── admin/page.tsx           # protected admin table + status updates
│   ├── admin/login/page.tsx     # admin login page
│   └── api/
│       ├── book/route.ts        # POST /api/book
│       ├── call-result/route.ts # POST /api/call-result
│       └── admin/
│           ├── login/route.ts       # POST /api/admin/login
│           ├── logout/route.ts      # POST /api/admin/logout
│           └── bookings/[id]/status/route.ts # POST status update
├── components/
│   ├── SiteHeader.tsx
│   ├── SiteFooter.tsx           # includes dashboard + admin links
│   ├── AdminLogin.tsx
│   ├── DoctorCard.tsx
│   ├── DoctorExplorer.tsx
│   ├── BookingForm.tsx          # booking form + confirmation (client)
│   ├── ContactForm.tsx          # contact form + confirmation (client)
│   └── icons.tsx
├── lib/
│   ├── auth.ts                   # admin password/session cookie helpers
│   ├── db.ts                    # libSQL client + schema init
│   ├── booking.ts               # validation, dispatch, email, updates
│   ├── status.ts                # booking status options/labels
│   ├── doctors.ts
│   └── clinic.ts
├── proxy.ts                     # dashboard Basic Auth
├── .env                         # local secrets (gitignored)
├── .env.example                 # env template
├── package.json
├── next.config.mjs
├── postcss.config.mjs
└── tsconfig.json
```

`data/bookings.db` is local-only and gitignored. `out/` is no longer generated because the app is no longer a static export.

## Customization

- **Doctors, specialties, reasons, time slots:** `lib/doctors.ts`. Add a doctor object; the `id` is used in `/book?doctor=<id>`.
- **Colors, fonts, shadows:** the `@theme` block in `app/globals.css`.
- **Copy:** the page components under `app/`.
- **Clinic details:** name, phone, email, address, and hours live in `lib/clinic.ts`; the phone `tel:` link uses the full number.
- **Logo:** `public/logo.jpg`.
- **Doctor photo:** add a file to `public/photos/` and set `photo` on the doctor in `lib/doctors.ts`.
- **Booking backend:** `app/api/book/route.ts` and `lib/booking.ts`. Change `OMNIDIM_AGENT_ID`, `MY_EMAIL`, `RESEND_FROM_EMAIL`, and the database env vars in `.env`/Vercel.
- **Webhook:** `app/api/call-result/route.ts`.
- **Dashboard:** `app/dashboard/page.tsx` and `proxy.ts`.
- **SEO:** titles/descriptions per page in each `page.tsx`.

## Accessibility and performance

- Semantic page structure, skip link, and labeled form fields.
- Inline errors with `aria-invalid` / `aria-describedby`; the first invalid field receives focus.
- Keyboard-operable navigation, filters, and menus; visible focus rings.
- Respects `prefers-reduced-motion`.
- Mobile-first responsive layout; no horizontal overflow at phone widths (verified at 390px).
- Server-rendered pages and API routes; client components are limited to form behavior and the doctor explorer.

## Notes

- The phone, email, and address are the clinic details you provided. The hours shown (Mon–Sat, 9:00 AM–5:00 PM, closed Sunday) are a placeholder schedule — replace them in `lib/clinic.ts` with the clinic's actual timings.
- The site is not a real medical provider; for an emergency, call 112 (or 108 for ambulance) — the contact page says this explicitly.
- The contact form remains a client-side demo unless you wire it to an endpoint; only the booking form and call-result webhook are implemented.
- SQLite is used locally and via Turso in production. A local `data/bookings.db` is single-instance; use Turso for Vercel.
- `.env` is gitignored. Keys shared in chat should be rotated if the chat is exposed. The dashboard uses HTTP Basic Auth; put it behind HTTPS (Vercel does) and consider SSO/Vercel Protection for stronger access control.
- `/api/book` is limited to 10 submissions per IP per 10 minutes per function instance. Adjust the limit in `app/api/book/route.ts` if your traffic is different.
- `/api/call-result` returns 200 for duplicates and 404 for unknown calls; it does not retry the email on failure. If the email fails, the call log is still saved; check the dashboard and resend manually if needed.

## Verified in this project

- `npm run build` exits 0 and builds the app with `/api/book`, `/api/call-result`, `/api/admin/login`, `/api/admin/logout`, `/api/admin/bookings/[id]/status`, and `/admin`.
- `npm start` serves the site and both API routes at http://localhost:3000.
- `/dashboard` returns 401 without credentials and 200 with them.
- `/admin` redirects to the login page without a session; a valid login creates an HttpOnly session cookie, and the page lists bookings with their status and linked call recording/outcome.
- `/admin` status update posts to `/api/admin/bookings/[id]/status`, updates the SQLite row, and re-renders `/admin` with a success banner; an unauthenticated update redirects to login.
- Live booking test: `POST /api/book` returned `ok: true`, reference `CC-51C8C9`, call `dispatched` (requestId 13170252), and Resend `sent`.
- Live webhook test: `POST /api/call-result` with that request ID inserted a call log, updated the booking to `confirmed`, and sent the result email (`01a291f5-…`).
- Phone-only webhook test (no call request ID) matched the booking by the last 10 digits and inserted the log.
- Dashboard test showed the booking, `confirmed`/reschedule status, recording link, and transcript.
- Duplicate webhook returns `duplicate: true`; unknown call returns 404; invalid booking returns 422; webhook without the secret returns 401.
- A dedicated “Appointment Confirmation” OmniDimension agent (296142) resolves the patient name, doctor, date, and time; the original booking agent (296132) is unchanged.
- Mobile 390px pages have no horizontal overflow; desktop layout verified at 1440px.