/* Safe localStorage helpers — never throw (private mode, quota, blocked storage). */

export const storage = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  },
  set<T>(key: string, value: T): void {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage unavailable — keep working in memory */
    }
  },
  push<T>(key: string, value: T): void {
    const list = storage.get<T[]>(key, []);
    storage.set(key, [...list, value]);
  },
};

export const STORAGE_KEYS = {
  cart: "tt.cart.v1",
  wishlist: "tt.wishlist.v1",
  demoOrders: "tt.demo.orders",
  demoCustomOrders: "tt.demo.customOrders",
  demoWorkshopRegistrations: "tt.demo.workshopRegistrations",
  demoContactMessages: "tt.demo.contactMessages",
  demoNewsletter: "tt.demo.newsletter",
} as const;
