import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Heart } from "lucide-react";
import { useUIStore } from "@/store/uiStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { useProductActions } from "@/hooks/useProductActions";
import { categoryName } from "@/data/categories";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ProductImage } from "@/components/shared/ProductImage";
import { AvailabilityLabel, ColorSwatches, PriceTag, QuantitySelector } from "./ProductBits";
import { cn } from "@/utils/cn";

export function QuickViewDialog() {
  const product = useUIStore((s) => s.quickViewProduct);
  const close = useUIStore((s) => s.closeQuickView);
  const wished = useWishlistStore((s) => (product ? s.ids.includes(product.id) : false));
  const { addToCart, toggleWishlist } = useProductActions();
  const [color, setColor] = useState<string>();
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setColor(product?.colors[0]?.name);
    setQty(1);
  }, [product]);

  return (
    <Dialog open={!!product} onOpenChange={(open) => !open && close()}>
      {product && (
        <DialogContent className="max-w-3xl">
          <div className="grid grid-cols-1 md:grid-cols-2">
            <ProductImage src={product.images[0]} alt={product.name} className="aspect-[4/5] w-full md:aspect-auto md:h-full" />
            <div className="flex flex-col p-6 sm:p-8">
              <p className="text-[0.7rem] tracking-[0.16em] text-muted uppercase">{categoryName(product.category)}</p>
              <DialogTitle className="mt-1 font-serif text-2xl">{product.name}</DialogTitle>
              <PriceTag product={product} className="mt-2 text-lg" />
              <DialogDescription className="mt-4 text-sm text-muted">{product.shortDescription}</DialogDescription>
              <AvailabilityLabel availability={product.availability} className="mt-4" />

              {product.colors.length > 0 && (
                <div className="mt-6">
                  <p className="mb-2.5 text-xs font-medium">
                    Colour: <span className="font-normal text-muted">{color}</span>
                  </p>
                  <ColorSwatches colors={product.colors} value={color} onChange={setColor} size="sm" name={product.name} />
                </div>
              )}

              <div className="mt-6 flex items-center gap-3">
                <QuantitySelector value={qty} onChange={setQty} />
                <Button
                  variant="secondary"
                  size="icon"
                  className="size-11"
                  onClick={() => toggleWishlist(product)}
                  aria-label={wished ? "Remove from wishlist" : "Save to wishlist"}
                  aria-pressed={wished}
                >
                  <Heart key={String(wished)} className={cn(wished && "animate-[pop_.45s_ease-out] fill-current")} />
                </Button>
              </div>

              <Button
                className="mt-4 w-full"
                size="lg"
                disabled={product.availability === "out_of_stock"}
                onClick={() => addToCart(product, { quantity: qty, color }) && close()}
              >
                Add to Bag
              </Button>
              <Link
                to={`/product/${product.slug}`}
                onClick={close}
                className="mt-5 inline-flex items-center gap-1.5 self-start text-sm text-cocoa underline-offset-4 hover:underline"
              >
                View full details <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}
