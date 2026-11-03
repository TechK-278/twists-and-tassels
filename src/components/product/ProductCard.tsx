import { Link } from "react-router-dom";
import { Eye, Heart, ShoppingBag } from "lucide-react";
import type { Product } from "@/types";
import { categoryName } from "@/data/categories";
import { useWishlistStore } from "@/store/wishlistStore";
import { useUIStore } from "@/store/uiStore";
import { useProductActions } from "@/hooks/useProductActions";
import { ProductImage } from "@/components/shared/ProductImage";
import { PriceTag, ProductBadges } from "./ProductBits";
import { cn } from "@/utils/cn";

export function ProductCard({ product, priority }: { product: Product; priority?: boolean }) {
  const wished = useWishlistStore((s) => s.ids.includes(product.id));
  const openQuickView = useUIStore((s) => s.openQuickView);
  const { addToCart, toggleWishlist } = useProductActions();
  const href = `/product/${product.slug}`;
  const hoverImage = product.images[1];

  return (
    <article className="group relative flex flex-col">
      <div className="relative">
        <Link to={href} className="block" aria-label={product.name} tabIndex={-1}>
          <ProductImage
            src={product.images[0]}
            alt={product.name}
            priority={priority}
            className="aspect-[4/5] w-full"
            imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
          {hoverImage && (
            <img
              src={hoverImage}
              alt=""
              aria-hidden
              loading="lazy"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100 max-md:hidden"
              onError={(e) => (e.currentTarget.style.display = "none")}
            />
          )}
        </Link>

        <ProductBadges product={product} className="absolute top-3 left-3" />

        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={wished}
          className="absolute top-3 right-3 grid size-9 place-items-center rounded-full bg-ivory/90 text-ink shadow-sm transition hover:bg-ivory hover:text-cocoa"
        >
          <Heart className={cn("size-4", wished && "fill-cocoa text-cocoa")} />
        </button>

        {/* Desktop hover actions */}
        <div className="absolute inset-x-3 bottom-3 hidden translate-y-2 gap-2 opacity-0 transition duration-300 group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 md:flex">
          <button
            type="button"
            onClick={() => addToCart(product)}
            disabled={product.availability === "out_of_stock"}
            className="flex h-10 flex-1 items-center justify-center gap-2 bg-cocoa text-xs font-medium tracking-wide text-ivory transition hover:bg-cocoa-dark disabled:opacity-50"
          >
            <ShoppingBag className="size-3.5" aria-hidden /> Add to Bag
          </button>
          <button
            type="button"
            onClick={() => openQuickView(product)}
            aria-label={`Quick view ${product.name}`}
            className="grid size-10 place-items-center bg-ivory text-ink transition hover:text-cocoa"
          >
            <Eye className="size-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col pt-4">
        <p className="text-[0.7rem] tracking-[0.16em] text-muted uppercase">{categoryName(product.category)}</p>
        <h3 className="mt-1 font-serif text-[1.05rem] leading-snug">
          <Link to={href} className="transition-colors hover:text-cocoa focus-visible:text-cocoa">
            {product.name}
          </Link>
        </h3>
        <PriceTag product={product} className="mt-1.5 text-[0.92rem]" />

        {/* Mobile actions (no hover on touch) */}
        <div className="mt-3 flex gap-2 md:hidden">
          <button
            type="button"
            onClick={() => addToCart(product)}
            disabled={product.availability === "out_of_stock"}
            className="flex h-10 flex-1 items-center justify-center gap-1.5 border border-cocoa text-xs font-medium text-cocoa transition active:bg-cocoa active:text-ivory disabled:opacity-50"
          >
            <ShoppingBag className="size-3.5" aria-hidden /> Add
          </button>
          <button
            type="button"
            onClick={() => openQuickView(product)}
            aria-label={`Quick view ${product.name}`}
            className="grid size-10 place-items-center border border-line text-ink"
          >
            <Eye className="size-4" />
          </button>
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ products, className }: { products: Product[]; className?: string }) {
  return (
    <div className={cn("grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-8", className)}>
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < 4} />
      ))}
    </div>
  );
}

export function ProductGridSkeleton({ count = 8, className }: { count?: number; className?: string }) {
  return (
    <div
      className={cn("grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-8", className)}
      aria-busy="true"
      aria-label="Loading products"
    >
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="animate-shimmer">
          <div className="aspect-[4/5] bg-blush-soft" />
          <div className="mt-4 h-2.5 w-16 bg-line" />
          <div className="mt-2.5 h-4 w-3/4 bg-line" />
          <div className="mt-2 h-3.5 w-14 bg-line" />
        </div>
      ))}
    </div>
  );
}
