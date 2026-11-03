import { create } from "zustand";
import type { CartItem, Product } from "@/types";
import { cartService } from "@/services/cartService";

export const MAX_QTY = 10;

interface AddOptions {
  quantity?: number;
  color?: string;
  customization?: string;
}

interface CartState {
  items: CartItem[];
  add: (product: Product, options?: AddOptions) => void;
  updateQuantity: (lineId: string, quantity: number) => void;
  remove: (lineId: string) => void;
  /** Put back a previously removed line (used by "Undo"). */
  restore: (item: CartItem) => void;
  clear: () => void;
}

const lineIdFor = (productId: string, color?: string, customization?: string) =>
  [productId, color ?? "", customization?.trim().toLowerCase() ?? ""].join("|");

export const useCartStore = create<CartState>((set) => ({
  items: cartService.load(),

  add: (product, { quantity = 1, color, customization } = {}) =>
    set((state) => {
      const lineId = lineIdFor(product.id, color, customization);
      const existing = state.items.find((i) => i.lineId === lineId);
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.lineId === lineId ? { ...i, quantity: Math.min(MAX_QTY, i.quantity + quantity) } : i,
          ),
        };
      }
      const item: CartItem = {
        lineId,
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        image: product.images[0] ?? "",
        quantity: Math.min(MAX_QTY, quantity),
        color,
        customization: customization?.trim() || undefined,
      };
      return { items: [...state.items, item] };
    }),

  updateQuantity: (lineId, quantity) =>
    set((state) => ({
      items: state.items.map((i) =>
        i.lineId === lineId ? { ...i, quantity: Math.max(1, Math.min(MAX_QTY, quantity)) } : i,
      ),
    })),

  remove: (lineId) => set((state) => ({ items: state.items.filter((i) => i.lineId !== lineId) })),

  restore: (item) =>
    set((state) => (state.items.some((i) => i.lineId === item.lineId) ? state : { items: [...state.items, item] })),

  clear: () => set({ items: [] }),
}));

// Persist every change through the service layer.
useCartStore.subscribe((state) => cartService.save(state.items));

// Keep tabs in sync.
if (typeof window !== "undefined") {
  window.addEventListener("storage", () => useCartStore.setState({ items: cartService.load() }));
}

export const selectCartCount = (s: CartState) => s.items.reduce((n, i) => n + i.quantity, 0);
