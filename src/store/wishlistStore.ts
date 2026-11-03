import { create } from "zustand";
import { wishlistService } from "@/services/wishlistService";

interface WishlistState {
  ids: string[];
  toggle: (productId: string) => boolean;
  remove: (productId: string) => void;
  clear: () => void;
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
  ids: wishlistService.load(),

  /** Returns true when the product was added, false when removed. */
  toggle: (productId) => {
    const has = get().ids.includes(productId);
    set({ ids: has ? get().ids.filter((id) => id !== productId) : [...get().ids, productId] });
    return !has;
  },

  remove: (productId) => set((s) => ({ ids: s.ids.filter((id) => id !== productId) })),

  clear: () => set({ ids: [] }),
}));

useWishlistStore.subscribe((state) => wishlistService.save(state.ids));

// Keep tabs in sync.
if (typeof window !== "undefined") {
  window.addEventListener("storage", () => useWishlistStore.setState({ ids: wishlistService.load() }));
}
