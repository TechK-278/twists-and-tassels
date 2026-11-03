import type { CartItem } from "@/types";
import { site } from "@/data/site";
import { storage, STORAGE_KEYS } from "@/utils/storage";

/* Cart persistence + pricing rules.
   Replace load/save with API calls once user accounts exist. */
export const cartService = {
  load: (): CartItem[] => storage.get<CartItem[]>(STORAGE_KEYS.cart, []),
  save: (items: CartItem[]) => storage.set(STORAGE_KEYS.cart, items),

  subtotal: (items: CartItem[]) => items.reduce((sum, i) => sum + i.price * i.quantity, 0),

  shipping(subtotal: number) {
    if (subtotal === 0) return 0;
    return subtotal >= site.shipping.freeShippingThreshold ? 0 : site.shipping.flatRate;
  },

  totals(items: CartItem[]) {
    const subtotal = cartService.subtotal(items);
    const shipping = cartService.shipping(subtotal);
    return { subtotal, shipping, total: subtotal + shipping };
  },
};
