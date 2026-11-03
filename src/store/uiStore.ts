import { create } from "zustand";
import type { Product } from "@/types";

interface UIState {
  searchOpen: boolean;
  mobileNavOpen: boolean;
  quickViewProduct: Product | null;
  setSearchOpen: (open: boolean) => void;
  setMobileNavOpen: (open: boolean) => void;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  searchOpen: false,
  mobileNavOpen: false,
  quickViewProduct: null,
  setSearchOpen: (searchOpen) => set({ searchOpen }),
  setMobileNavOpen: (mobileNavOpen) => set({ mobileNavOpen }),
  openQuickView: (quickViewProduct) => set({ quickViewProduct }),
  closeQuickView: () => set({ quickViewProduct: null }),
}));
