# Mutech Store - Storefront + Admin

Customer-facing e-commerce UI for Mutech Store, a retailer of new, refurbished and
secondhand laptops, MacBooks, iPhones and Android devices, backed by the Express/MySQL
API in the sibling `backend/` project. The admin panel lives in this same project under
`/admin` — see the dedicated section below.

## Stack

- React 19 + Vite
- Tailwind CSS v4 (via `@tailwindcss/vite` — no `tailwind.config.js`, theme lives in `src/index.css`)
- Lucide React for icons, zero emojis anywhere in the UI or codebase
- Poppins (the logo's typeface) loaded from Google Fonts
- Plain `fetch` for API calls (see `src/lib/api.js`) — no HTTP client dependency

## Getting started

The backend must be running first (see its own README) — this app fetches everything
live, there's no mock-data fallback anymore.

```bash
npm install
cp .env.example .env    # points at the backend; defaults to http://localhost:4000/api
npm run dev
```

## How the business model shows up in the UI

The admin uploads and manages every listing, would-be sellers apply rather than self-list,
and buyers only need an account for one specific feature:

- **Browsing, search, and the cart require nothing.** No login wall anywhere in the shopping flow.
- **Bookmarking (the heart icon) requires a buyer account.** Tapping it while signed out
  opens `AuthModal` instead of silently failing; sign in or create an account, and the
  bookmark goes through immediately.
- **Every path ends at WhatsApp, not a payment page** (`src/lib/whatsapp.js`):
  - Opening a product's modal gives a direct **"Ask about this item on WhatsApp"** button
    for a single-item enquiry right now.
  - The cart drawer's **"Checkout on WhatsApp"** button sends one message listing
    everything queued up, for people who want to batch a few devices into one enquiry.
  - Both build a `wa.me` link with a prefilled message — nothing is sent automatically,
    the person still has to hit send in WhatsApp.
- **"Sell your device"** (header on desktop, mobile menu, footer) opens a public form —
  no account, just a lead that lands in the admin panel's Applications tab for review.

## Project structure

```
src/
  components/         One component per file, the customer storefront
                         (Logo.jsx carries the brand; CircuitBackground.jsx is used on the admin sign-in)
  context/
    AuthContext       Buyer signup/login/logout, JWT in localStorage
    BookmarksContext   Single source of truth for bookmark state; owns the auth-gate
    CartContext        Local cart (qty, remove, clear) + the drawer's open state
  hooks/
    useDevices.js      Fetches /api/devices with category/search filters + loading/error
  lib/
    api.js             fetch wrapper — attaches the buyer JWT, handles multipart bodies
    brand.js            Business name, tagline, email, WhatsApp number, social links
    whatsapp.js         Builds the wa.me links from brand.js
    circuitTraces.js    Generated circuit-trace paths (admin sign-in background)
  data/
    categories.js       Still local — small, stable taxonomy, not worth a round trip
  App.jsx               Top-level storefront state: selected product, sell modal, category/search

  admin/                Everything for /admin — kept in its own subtree so it's obvious
                         what's storefront vs. internal tool. Separate api.js (different
                         token key), separate auth context — nothing shared with the
                         buyer-facing code above except the design tokens.
    AdminApp.jsx         Login gate + state-based view switching (devices/form/applications)
    components/          Login, DashboardShell, DevicesList, DeviceForm, PhotoSlotUploader,
                         ApplicationsList
    constants/
      photoSlots.js       Mirrors the backend's copy — keep them in sync if you edit either
      options.js
    context/AdminAuthContext.jsx
    lib/api.js

main.jsx                 Reads the URL: /admin renders AdminApp, everything else renders
                         the storefront. No router dependency — it's the only fork in the
                         whole app, and the admin side has its own view state internally.
```

`src/data/products.js` from the mock-data stage is gone — `ProductGrid` and `Hero` both
fetch real devices now (the `Hero` is a photo background plus the intro text and does not fetch anything).

## Design tokens

Everything lives in `src/index.css` under `@theme`:

| Token | Value | Where it comes from |
|-------|-------|---------------------|
| `cobalt-800` | `#1E3A8E` | The logo's background blue. Primary buttons, hero, footer |
| `cobalt-300` | `#A9BBF0` | The pale blue of the logo's circuit traces. Text and lines on blue |
| `cobalt-50` to `cobalt-950` | tinted scale | Surfaces, borders, hover states |
| `ink` | `#05080F` | The logo's black. Body and heading text |
| white | `#FFFFFF` | The wordmark. Buttons on blue, cards |

Typeface is Poppins (the logo's own). Corners are tight on purpose (`--radius-*` in the
theme), because the wordmark and its bar are rectangular. The hero is a full-bleed photo at
`public/hero.jpg` under a cobalt gradient that keeps the text readable; if the file is missing
it falls back to the solid brand blue. The circuit artwork is now only the admin sign-in
background. Slate is used only for neutral grey text and borders.

## Known interaction decisions

- **Refurbished** is a cross-cutting filter (`condition != 'New'`), not a literal category
  — same as before, now enforced on the backend instead of client-side.
- Clicking a product card opens the detail modal; the card's own quick-add button still
  adds to cart directly without opening it, for people who already know what they want.
- The cart is never cleared automatically after "Checkout on WhatsApp" - there's a manual
  "Clear cart" link in the drawer instead, since opening WhatsApp doesn't guarantee the
  person actually sent the message.

## Admin panel (`/admin`)

Sign in at `/admin` with a seeded admin account (see the backend README) to manage
listings and review seller applications. There's no self-registration screen — admin
accounts are created directly in the database, on purpose.

- **Devices** — every listing regardless of status, with edit/delete. "Add Device" opens
  the same form used for editing.
- **Device form** — every field the storefront displays, plus the 6-photo-slot uploader
  (`admin/constants/photoSlots.js`, mirrored from the backend's copy of the same list —
  update both if you ever change the slots). Slots 1-3 are marked **Required** and
  blocked client-side on *creation only*; editing an existing device never forces you to
  backfill missing photos, it just shows a small warning if any required slot is still empty.
- **Applications** — pending / approved / rejected tabs, with a count badge on the nav
  item itself for pending ones (refetched on every view switch — good enough to notice a
  new one without needing a websocket or polling setup for this). Approving doesn't create
  a listing by itself — a separate **"Create Listing"** button on approved applications
  opens the device form pre-filled with what the seller submitted (name, category,
  condition, asking price, location, description), defaulted to
  `ownership: consignment`. The application was always just a lead; you still confirm
  details and add real photos before it goes live.

The photo slot wording (front-open, keyboard/ports close-up, back/lid, underside, angle,
screen test) comes from reading the six reference photos in the original brief — there
were no explicit labels attached to them, so this is a reasonable interpretation, not
literal instructions that came through. Easy to reword in `admin/constants/photoSlots.js`.

### Deploying the `/admin` route

Because this is one single-page app with a client-side fork rather than two separate
sites, the web server needs to serve `index.html` for `/admin` too (and for a page
refresh while on it) — `public/.htaccess` handles this for Apache/cPanel hosting
automatically once you deploy the built `dist/` folder. `public/robots.txt` also blocks
search engines from indexing `/admin`, since it's not meant to be public even though
nothing sensitive is actually exposed there without a real login.

## Push notifications and a mobile app

The backend can send push notifications to a companion mobile app (buyers get notified if
a bookmarked device drops in price or changes availability). That is why `push_token` exists
on the `users` table. No mobile app ships with this project, so nothing in this frontend
depends on it. See the backend README's "Push notifications" section.

## Intentionally not included

No payment integration, no order history, no routing (still a single scrollable page —
the modals and drawer cover every other view this needed).
