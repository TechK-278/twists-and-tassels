// Creates the tables and seeds the catalogue on first run.
// Usage: npm run db:setup   (reads DATABASE_URL from .env.local)
// Re-running is safe: existing products/workshops/settings are never overwritten.
import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";
import { products } from "../src/data/products.ts";
import { workshops } from "../src/data/workshops.ts";
import { site } from "../src/data/site.ts";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set. Run `vercel env pull .env.local` first.");
const sql = neon(url);

const schema = readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8")
  .split("\n")
  .filter((l) => !l.trim().startsWith("--"))
  .join("\n");
for (const stmt of schema.split(";").map((s) => s.trim()).filter(Boolean)) await sql.query(stmt);
console.log("✓ schema ready");

const [{ count: productCount }] = (await sql`SELECT count(*)::int AS count FROM products`) as { count: number }[];
if (productCount === 0) {
  for (const [i, p] of products.entries())
    await sql`INSERT INTO products (id, slug, sort, data) VALUES (${p.id}, ${p.slug}, ${i}, ${JSON.stringify(p)}::jsonb)`;
  console.log(`✓ seeded ${products.length} products`);
} else console.log(`• products already present (${productCount}), skipped`);

const [{ count: workshopCount }] = (await sql`SELECT count(*)::int AS count FROM workshops`) as { count: number }[];
if (workshopCount === 0) {
  for (const [i, w] of workshops.entries())
    await sql`INSERT INTO workshops (id, sort, data) VALUES (${w.id}, ${i}, ${JSON.stringify(w)}::jsonb)`;
  console.log(`✓ seeded ${workshops.length} workshops`);
} else console.log(`• workshops already present (${workshopCount}), skipped`);

await sql`INSERT INTO settings (key, value) VALUES ('store', ${JSON.stringify({ contact: site.contact, shipping: site.shipping })}::jsonb)
          ON CONFLICT (key) DO NOTHING`;
console.log("✓ settings ready");
