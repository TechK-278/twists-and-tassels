import { neon } from "@neondatabase/serverless";
import { site } from "../../src/data/site.js";
import type { StoreSettings } from "./schemas.js";

const url = process.env.DATABASE_URL;
export const sql = neon(url ?? "postgres://missing-database-url@localhost/db");

export async function getSettings(): Promise<StoreSettings> {
  const rows = await sql`SELECT value FROM settings WHERE key = 'store'`;
  // Falls back to the defaults in src/data/site.ts until the owner saves settings.
  return (rows[0]?.value as StoreSettings | undefined) ?? { contact: { ...site.contact }, shipping: { ...site.shipping } };
}

export const shippingFor = (subtotal: number, s: StoreSettings["shipping"]) =>
  subtotal === 0 || subtotal >= s.freeShippingThreshold ? 0 : s.flatRate;
