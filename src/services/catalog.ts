import type { Product, Workshop } from "@/types";
import { site } from "@/data/site";
import { http } from "./client";

interface Bootstrap {
  products: Product[];
  workshops: Workshop[];
  settings: { contact: typeof site.contact; shipping: typeof site.shipping; payment: typeof site.payment };
}

/** Catalogue + store settings, loaded once before the app renders (see main.tsx). */
export const catalog = { products: [] as Product[], workshops: [] as Workshop[] };

export async function loadCatalog() {
  const data = await http<Bootstrap>("/bootstrap");
  catalog.products = data.products;
  catalog.workshops = data.workshops;
  // Owner-edited contact details and shipping rules override the defaults in site.ts.
  Object.assign(site.contact, data.settings.contact);
  Object.assign(site.shipping, data.settings.shipping);
  Object.assign(site.payment, data.settings.payment);
}
