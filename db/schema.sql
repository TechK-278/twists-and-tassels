-- Twists & Tassels database schema (PostgreSQL / Neon).
-- Safe to run repeatedly: `npm run db:setup`.
-- Products, workshops and settings are stored as JSON documents validated by the API
-- (see api/_lib/schemas.ts), so adding a field doesn't need a migration.

CREATE TABLE IF NOT EXISTS products (
  id         text PRIMARY KEY,
  slug       text UNIQUE NOT NULL,
  active     boolean NOT NULL DEFAULT true,
  sort       integer NOT NULL DEFAULT 0,
  data       jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS workshops (
  id         text PRIMARY KEY,
  active     boolean NOT NULL DEFAULT true,
  sort       integer NOT NULL DEFAULT 0,
  data       jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS settings (
  key        text PRIMARY KEY,
  value      jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS orders (
  id             serial PRIMARY KEY,
  reference      text UNIQUE NOT NULL,
  full_name      text NOT NULL,
  email          text NOT NULL,
  phone          text NOT NULL,
  address        text NOT NULL,
  city           text NOT NULL,
  state          text NOT NULL,
  pincode        text NOT NULL,
  notes          text,
  items          jsonb NOT NULL,
  subtotal       integer NOT NULL,
  shipping       integer NOT NULL,
  total          integer NOT NULL,
  payment_method text NOT NULL CHECK (payment_method IN ('cod', 'upi')),
  payment_status text NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'paid', 'refunded')),
  status         text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'confirmed', 'in_progress', 'shipped', 'delivered', 'cancelled')),
  admin_note     text,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS orders_created_idx ON orders (created_at DESC);

-- Custom-order requests, workshop registrations, contact messages, newsletter sign-ups.
CREATE TABLE IF NOT EXISTS submissions (
  id         serial PRIMARY KEY,
  reference  text UNIQUE NOT NULL,
  type       text NOT NULL CHECK (type IN ('custom-order', 'workshop', 'contact', 'newsletter')),
  data       jsonb NOT NULL,
  status     text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'done', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS submissions_type_idx ON submissions (type, created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS newsletter_email_idx ON submissions ((lower(data->>'email'))) WHERE type = 'newsletter';

-- UPI payments: customer-submitted transaction reference (UTR) + 'verifying' status.
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_reference text;
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_payment_status_check;
ALTER TABLE orders ADD CONSTRAINT orders_payment_status_check CHECK (payment_status IN ('unpaid', 'verifying', 'paid', 'refunded'));

-- Per-IP rate limits for login, orders, forms and uploads (see api/_lib/ratelimit.ts).
CREATE TABLE IF NOT EXISTS rate_limits (
  key          text PRIMARY KEY,
  window_start timestamptz NOT NULL,
  count        integer NOT NULL
);
