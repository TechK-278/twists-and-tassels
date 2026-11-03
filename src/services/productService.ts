import { products } from "@/data/products";
import type { Product, ProductQuery } from "@/types";
import { http, IS_MOCK, mockDelay } from "./client";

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

const toParams = (q: ProductQuery = {}) =>
  new URLSearchParams(
    Object.entries(q)
      .filter(([, v]) => v != null && v !== "")
      .map(([k, v]) => [k, Array.isArray(v) ? v.join(",") : String(v)]),
  ).toString();

export const productService = {
  async list(query?: ProductQuery): Promise<Product[]> {
    if (!IS_MOCK) return http<Product[]>(`/products?${toParams(query)}`);
    await mockDelay();
    return filterProducts(products, query);
  },

  /** Accepts either the product id or its slug. */
  async get(idOrSlug: string): Promise<Product | null> {
    if (!IS_MOCK) return http<Product>(`/products/${idOrSlug}`);
    await mockDelay(250);
    return products.find((p) => p.id === idOrSlug || p.slug === idOrSlug) ?? null;
  },

  async bestSellers(limit = 8): Promise<Product[]> {
    const list = await productService.list({ bestSeller: true });
    return list.slice(0, limit);
  },

  async related(product: Product, limit = 4): Promise<Product[]> {
    if (!IS_MOCK) return http<Product[]>(`/products/${product.id}/related?limit=${limit}`);
    await mockDelay(200);
    const same = products.filter((p) => p.category === product.category && p.id !== product.id);
    const others = products.filter((p) => p.category !== product.category && p.featured);
    return [...same, ...others].slice(0, limit);
  },

  /** Instant (synchronous) search used by the header search dialog. */
  searchSync(term: string, limit = 6): Product[] {
    return term.trim() ? filterProducts(products, { search: term }).slice(0, limit) : [];
  },

  priceBounds() {
    const prices = products.map((p) => p.price);
    return { min: Math.min(...prices), max: Math.max(...prices) };
  },

  getManySync(ids: string[]): Product[] {
    return ids.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => !!p);
  },
};
