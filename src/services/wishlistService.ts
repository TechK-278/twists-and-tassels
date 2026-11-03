import { storage, STORAGE_KEYS } from "@/utils/storage";

/* Wishlist persistence — stores product ids only.
   Replace with API calls once user accounts exist. */
export const wishlistService = {
  load: (): string[] => storage.get<string[]>(STORAGE_KEYS.wishlist, []),
  save: (ids: string[]) => storage.set(STORAGE_KEYS.wishlist, ids),
};
