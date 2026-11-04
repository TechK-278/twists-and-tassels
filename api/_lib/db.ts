import { neon } from "@neondatabase/serverless";
import { site } from "../../src/data/site.js";
import type { StoreSettings } from "./schemas.js";

const url = process.env.DATABASE_URL;
export const sql = neon(url ?? "postgres://missing-database-url@localhost/db");

export async function getSettings(): Promise<StoreSettings> {
  const rows = await sql`SELECT value FROM settings WHERE key = 'store'`;
  const saved = rows[0]?.value as Partial<StoreSettings> | undefined;
  // Defaults from src/data/site.ts fill any section the owner hasn't saved yet.
  return {
    contact: { ...site.contact, ...saved?.contact },
    shipping: { ...site.shipping, ...saved?.shipping },
    payment: { ...site.payment, ...saved?.payment },
  };
}

export const shippingFor = (subtotal: number, s: StoreSettings["shipping"]) =>
  subtotal === 0 || subtotal >= s.freeShippingThreshold ? 0 : s.flatRate;
