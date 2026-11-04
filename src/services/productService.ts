import type { Product, ProductQuery } from "@/types";
import { catalog } from "./catalog";

const normalize = (s: string) => s.toLowerCase().trim();

export function filterProducts(list: Product[], q: ProductQuery = {}): Product[] {
  let result = [...list];

  if (q.search) {
    const terms = normalize(q.search).split(/\s+/).filter(Boolean);
    result = result.filter((p) => {
      const hay = normalize([p.name, p.shortDescription, p.category, ...p.tags].join(" "));
      return terms.every((t) => hay.includes(t));
    });
  }
  const { categories, minPrice, maxPrice } = q;
  if (categories?.length) result = result.filter((p) => categories.includes(p.category));
  if (minPrice != null) result = result.filter((p) => p.price >= minPrice);
  if (maxPrice != null) result = result.filter((p) => p.price <= maxPrice);
  if (q.bestSeller) result = result.filter((p) => p.bestSeller);
  if (q.isNew) result = result.filter((p) => p.isNew);

  switch (q.sort) {
    case "newest":
      result.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      break;
    case "price-asc":
      result.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      result.sort((a, b) => b.price - a.price);
      break;
    case "name":
      result.sort((a, b) => a.name.localeCompare(b.name));
      break;
    default:
      result.sort(
        (a, b) =>
          Number(b.featured) - Number(a.featured) ||
          Number(b.bestSeller) - Number(a.bestSeller) ||
          b.createdAt.localeCompare(a.createdAt),
      );
  }
  return result;
}

/* Products come from the catalogue loaded at startup (see catalog.ts), so lookups are instant.
   Methods stay async so pages keep their loading/error handling. */
export const productService = {
  async list(query?: ProductQuery): Promise<Product[]> {
    return filterProducts(catalog.products, query);
  },

  /** Accepts either the product id or its slug. */
  async get(idOrSlug: string): Promise<Product | null> {
    return catalog.products.find((p) => p.id === idOrSlug || p.slug === idOrSlug) ?? null;
  },

  async bestSellers(limit = 8): Promise<Product[]> {
    return filterProducts(catalog.products, { bestSeller: true }).slice(0, limit);
  },

  async related(product: Product, limit = 4): Promise<Product[]> {
    const same = catalog.products.filter((p) => p.category === product.category && p.id !== product.id);
    const others = catalog.products.filter((p) => p.category !== product.category && p.featured);
    return [...same, ...others].slice(0, limit);
  },

  /** Instant search used by the header search dialog. */
  searchSync(term: string, limit = 6): Product[] {
    return term.trim() ? filterProducts(catalog.products, { search: term }).slice(0, limit) : [];
  },

  getManySync(ids: string[]): Product[] {
    return ids.map((id) => catalog.products.find((p) => p.id === id)).filter((p): p is Product => !!p);
  },
};
