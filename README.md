# Twists & Tassels — Crochet By Hetvi

Frontend for the Twists & Tassels handmade crochet store.
React 19 · TypeScript · Vite · Tailwind CSS v4 · shadcn-style UI (Radix) · React Router · Framer Motion · Zustand · React Hook Form + Zod · Sonner.

> **Full stack.** React frontend + one Vercel Function (`api/index.ts`) + Neon Postgres + Vercel Blob for images. Orders are priced on the server. The owner manages everything at **`/admin`**.

## Getting started

```bash
npm install
vercel env pull .env.local   # DATABASE_URL, BLOB_READ_WRITE_TOKEN, ADMIN_PASSWORD, SESSION_SECRET
npm run db:setup             # creates tables, seeds products/workshops (safe to re-run)
npm run dev                  # http://localhost:5173 — site + API (the API runs inside Vite locally)
npm run test:api             # API smoke test (needs `npm run dev` running)
npm run build                # type-check + production build
```

Deploys happen automatically when you `git push` to `main` (Vercel).

## Admin panel

Open **`/admin`** (e.g. https://twists-and-tassels.vercel.app/admin) and sign in with `ADMIN_PASSWORD`
(stored in `.env.local` and in Vercel → Project → Settings → Environment Variables; change it there and redeploy).

- **Orders** — search/filter, update status and payment, private notes, call/WhatsApp/email the customer
- **Products** — add, edit, hide, delete; prices and sale prices; photo upload and ordering; colours; stock; labels
- **Workshops** — dates, fees, seats, venue, poster
- **Inbox** — custom requests (with reference photos), workshop sign-ups, messages, newsletter subscribers
- **Store settings** — email, WhatsApp, phone, city, shipping charge, free-shipping threshold

Shop changes appear within about a minute (the catalogue is cached briefly at the edge).

## Where to edit things

| What | File |
| --- | --- |
| Contact details (email, WhatsApp, phone, city), Instagram, shipping fee and free-shipping threshold | `src/data/site.ts` |
| Products (names, **prices**, descriptions, colours, photos, stock) | `src/data/products.ts` |
| Categories (names, taglines, images) | `src/data/categories.ts` |
| Workshops (dates, fees, seats, venue) | `src/data/workshops.ts` |
| Testimonials (demo), Instagram gallery, FAQs | `src/data/content.ts` |
| Shipping / Return / Privacy / Terms text | `src/data/policies.ts` (text in `[brackets]` needs a decision) |
| Form dropdown options (states, occasions, budgets…) | `src/data/options.ts` |
| Brand colours and fonts | `src/index.css` (`:root` variables) |
| Logo (text wordmark) | `src/components/layout/Logo.tsx` |
| About page story | `src/pages/AboutPage.tsx` |

### Images

```
public/images/
├── products/     <product-key>-1.jpg, -2.jpg …   (first image = cover)
├── categories/   flowers.jpg, bouquets.jpg, …     (one per category)
├── banners/      hero-main.jpg, hero-detail.jpg, brand-story.jpg, custom-order.jpg, workshop posters
└── logo/         (empty: add an image logo here if you want one)
```

To change a photo, overwrite the file with the same name, or change the path in `products.ts`.
If an image is missing or fails to load, the site shows a soft "Photo coming soon" placeholder instead of a broken image (see *Crochet Flower Rakhi*).
Your original Instagram downloads are kept in `reference/original-instagram-images/`.

## Project structure

```
src/
├── App.tsx                 routes (pages are lazy-loaded)
├── main.tsx
├── index.css               design tokens + Tailwind
├── assets/                 static assets imported by code
├── components/
│   ├── ui/                 Button, form controls, Dialog/Sheet, Accordion (shadcn-style)
│   ├── layout/             Navbar, MobileNav, SearchDialog, Footer, Logo
│   ├── home/               homepage sections
│   ├── product/            ProductCard/Grid, ProductListing (filters), QuickView, OrderSummary
│   └── shared/             ProductImage (fallback), ImageUploadField, Seo, headings, states
├── data/                   ALL editable business data (mock)
├── hooks/                  useAsync, useProductActions, useHashScroll
├── layouts/                RootLayout
├── pages/                  one file per route
├── services/               productService, cartService, wishlistService, orderService,
│                           customOrderService, workshopService, contactService
├── store/                  Zustand: cart, wishlist, UI
├── types/                  domain types
└── utils/                  cn, formatting, validation schemas, safe localStorage
```

## Backend

| Piece | Where |
| --- | --- |
| API (all routes) | `api/index.ts` — `/api/bootstrap`, `/api/orders`, `/api/submissions/:type`, `/api/upload`, `/api/admin/*` |
| Validation | `api/_lib/schemas.ts` + shared form rules in `src/utils/validation.ts` |
| Admin sign-in | `api/_lib/auth.ts` — signed HttpOnly cookie, 7-day session |
| Database schema | `db/schema.sql` (products, workshops, settings, orders, submissions) |
| Seed / setup | `scripts/db-setup.ts` (`npm run db:setup`) |
| Frontend API calls | `src/services/*` (`catalog.ts` loads products, workshops and settings once at start-up) |

Payments: Cash on Delivery or UPI after confirmation (no online payment). To add Razorpay later, create the order in
`POST /api/orders`, then confirm payment with Razorpay's webhook before marking it paid.

## Security

- **Admin:** signed HttpOnly cookie, 7-day session, ended by sign-out or by changing `ADMIN_PASSWORD`. Use 12+ characters; the panel warns if it is shorter.
- **Rate limits (per IP, `api/_lib/ratelimit.ts`):** login 10 per 15 min, orders 15 per hour, forms 20 per hour, public uploads 20 per hour, UTR 10 per hour.
- **Headers:** CSP and other security headers live in `vercel.json`. If you add an outside script, font or image host, add it to the CSP there. Test with `npm run build`, then `API_PROXY=http://localhost:5173 npx vite preview` while `npm run dev` runs.
- **Secrets:** only in `.env.local` (git-ignored) and Vercel environment variables.

**Local development uses the live database.** Orders, forms and admin edits made on localhost are real. Never save test values in Store settings, and keep `npm run test:api` free of writes to real settings.
