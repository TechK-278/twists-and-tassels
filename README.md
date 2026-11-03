# Twists & Tassels — Crochet By Hetvi

Frontend for the Twists & Tassels handmade crochet store.
React 19 · TypeScript · Vite · Tailwind CSS v4 · shadcn-style UI (Radix) · React Router · Framer Motion · Zustand · React Hook Form + Zod · Sonner.

> **Frontend only.** Checkout, custom orders, workshop registration, contact and newsletter are **demo flows**: nothing is sent to a server and no payment is taken. Submissions are stored in the browser's localStorage, behind a service layer, so you can connect a backend later.

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into /dist
npm run preview    # serve the production build
```

Requires Node.js 20+.

## Where to edit things

| What | File |
| --- | --- |
| Contact details (email, WhatsApp, phone, city), Instagram, announcement bar, shipping fee and free-shipping threshold | `src/data/site.ts` |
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
│   ├── layout/             AnnouncementBar, Navbar, MobileNav, SearchDialog, Footer, Logo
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

## Connecting a backend later

Every service in `src/services` checks `IS_MOCK` (true while `VITE_API_URL` is unset).
Create `.env` with `VITE_API_URL=https://api.example.com`, then implement the endpoints the services call:

- `GET /products`, `GET /products/:id`, `GET /products/:id/related`
- `POST /orders` (then hand off to a payment gateway such as Razorpay)
- `POST /custom-orders` (multipart, with reference images)
- `GET /workshops`, `POST /workshops/:id/registrations`
- `POST /contact`, `POST /newsletter`

Cart and wishlist persistence lives in `cartService` / `wishlistService` (`load`/`save`). Replace them with API calls once user accounts exist. Components don't need to change.
