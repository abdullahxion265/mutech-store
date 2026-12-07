# Mutech Store - Backend API

Express + MySQL API for the Mutech Store storefront and admin panel. Handles buyer
accounts (bookmarking only), admin-managed device listings with photo uploads, and the
seller-application intake.

## How access works

The shop is run by its admins rather than being an open marketplace:

- **Sellers never get accounts.** They submit a `seller_application`; an admin reviews it
  and, on approval, creates the real listing manually with proper photos.
- **Buyers can self-register**, but the *only* thing that requires an account is
  bookmarking. Browsing and enquiries don't.
- **Admins are seeded directly in the database** — there's no admin signup endpoint on
  purpose.

## Stack

Express 5, MySQL via `mysql2`, JWT auth (`jsonwebtoken` + `bcryptjs`), file uploads via
`multer` (local disk, served statically from `/uploads`).

## Setup

Requires a MySQL-compatible server (MariaDB is fine — this was built and tested against
MariaDB 10.11, matching a typical XAMPP setup).

```bash
npm install
cp .env.example .env        # then fill in your DB credentials
```

Create the database and import the schema — either via phpMyAdmin (create a
`mutech_store` database, then Import `db/schema.sql`), or from the CLI:

```bash
mysql -u root -p -e "CREATE DATABASE mutech_store;"
npm run migrate              # applies db/schema.sql
npm run seed                 # demo admin, demo buyer, and the 22-device catalog
npm run dev                  # nodemon, http://localhost:4000
```

Demo accounts created by the seed script:

| Role  | Email                     | Password       |
|-------|---------------------------|----------------|
| Admin | mutechinc7@gmail.com      | ChangeMe123!   |
| Buyer | buyer@example.com         | Password123!   |

**Change the admin password before this goes anywhere near production** — it's a seed
default, not a real credential.

## The 6-photo-slot system

Defined once in `src/constants/photoSlots.js` and enforced server-side on device
*creation* (not on edits — editing other fields shouldn't be blocked just because an
older listing is missing a photo slot):

1. Front View (Open) — **required**
2. Keyboard & Ports Close-up — **required**
3. Back / Lid Closed — **required**
4. Underside / Bottom View — optional
5. Side Angle View — optional
6. Screen / Display Test — optional

These were derived from the reference photos in the brief (front-open, a close detail
shot, the closed back, the underside, and two more angles) since the labels didn't come
through — see the "Admin panel" section of `frontend/README.md` for how this renders as
an upload UI (the admin panel lives at `/admin` inside that same project, not as a
separate app).

## API reference

All responses are JSON. Protected routes expect `Authorization: Bearer <token>`.

| Method | Path                        | Auth         | Notes |
|--------|-----------------------------|--------------|-------|
| POST   | `/api/auth/signup`          | —            | Buyer signup |
| POST   | `/api/auth/login`           | —            | Buyer login |
| GET    | `/api/auth/me`              | Buyer        | |
| POST   | `/api/auth/push-token`      | Buyer        | Saves a mobile app's Expo push token — see "Push notifications" below |
| POST   | `/api/admin/login`          | —            | No signup route exists for this |
| GET    | `/api/devices`              | Optional     | `?category=`, `?search=`; admins additionally see non-`available` items via `?status=` |
| GET    | `/api/devices/:id`          | Optional     | Auth (as a buyer) flags `isBookmarked` |
| POST   | `/api/devices`              | Admin        | Multipart — `photo_1`..`photo_6` fields |
| PUT    | `/api/devices/:id`          | Admin        | Multipart — only re-sent photo slots are replaced |
| DELETE | `/api/devices/:id`          | Admin        | Cascades to its photos and bookmarks |
| GET    | `/api/bookmarks`            | Buyer        | |
| POST   | `/api/bookmarks/:deviceId`  | Buyer        | |
| DELETE | `/api/bookmarks/:deviceId`  | Buyer        | |
| POST   | `/api/applications`         | —            | Public seller intake, optional `reference_photo` |
| GET    | `/api/applications`         | Admin        | `?status=pending\|approved\|rejected` |
| PATCH  | `/api/applications/:id`     | Admin        | `{ "status": "..." }` |

Category filtering also accepts `category=refurbished` as a cross-cutting filter (anything
with `condition != 'New'`), not a literal category column value — matching the storefront's
category pills.

## Push notifications

Uses Expo's push service (not raw Firebase), one `push_token` column per buyer, small fire-and-forget
helper functions in `src/utils/pushNotifications.js` that never block or fail the request
they're attached to — a bad push send just gets logged and swallowed.

**If your database already existed before this feature was added**, run the incremental
migration first (a fresh `npm run migrate` on a brand-new database already includes this
column and doesn't need it):

```bash
mysql -u your_user -p mutech_store < db/migrations/001_add_push_token.sql
```

Three trigger cases live in `devices.controller.js`'s `updateDevice`, firing only on a
real transition (never on an unrelated edit, and never on a price *increase*):

- A bookmarked device's `status` flips away from `available` → "no longer available"
- A bookmarked device's `status` flips back to `available` → "available again"
- A bookmarked device's `price` decreases → the price-drop message, with old and new price

Actual delivery to Expo's servers can't be verified without a real device. That part is standard, well-documented
Expo infrastructure and only needs a real `EAS project ID` on a mobile app's side to
start working for real. There is no mobile app in this project; this is groundwork for one.

## What's deliberately not here

No payment processing, no order/checkout table — cart checkout and single-item enquiries
both hand off to WhatsApp on the frontend, so there's nothing to process server-side yet.
If that changes later, `devices.status` already has a `sold` state ready to be set from
wherever that logic ends up living.
