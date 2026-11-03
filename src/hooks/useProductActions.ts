import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import type { Product } from "@/types";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";

/** Shared add-to-cart / wishlist behaviour with consistent toasts. */
export function useProductActions() {
  const add = useCartStore((s) => s.add);
  const toggle = useWishlistStore((s) => s.toggle);
  const navigate = useNavigate();

  const addToCart = (product: Product, options?: { quantity?: number; color?: string; customization?: string }) => {
    if (product.availability === "out_of_stock") {
      toast.error(`${product.name} is currently unavailable`);
      return false;
    }
    add(product, options);
    toast.success("Added to your bag", {
      description: product.name,
      action: { label: "View bag", onClick: () => navigate("/cart") },
    });
    return true;
  };

  const toggleWishlist = (product: Product) => {
    const added = toggle(product.id);
    if (added) {
      toast.success("Saved to wishlist", {
        description: product.name,
        action: { label: "View", onClick: () => navigate("/wishlist") },
      });
    } else {
      toast("Removed from wishlist", { description: product.name });
    }
  };

  return { addToCart, toggleWishlist };
}
