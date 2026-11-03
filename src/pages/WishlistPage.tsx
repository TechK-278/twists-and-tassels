import { Link } from "react-router-dom";
import { Heart, ShoppingBag, X } from "lucide-react";
import { toast } from "sonner";
import { useWishlistStore } from "@/store/wishlistStore";
import { useCartStore } from "@/store/cartStore";
import { productService } from "@/services/productService";
import { useProductActions } from "@/hooks/useProductActions";
import { categoryName } from "@/data/categories";
import { Button } from "@/components/ui/button";
import { ProductImage } from "@/components/shared/ProductImage";
import { EmptyState, PageHeader, Seo } from "@/components/shared/Primitives";
import { AvailabilityLabel, PriceTag } from "@/components/product/ProductBits";
import { pluralize } from "@/utils/format";

export default function WishlistPage() {
  const ids = useWishlistStore((s) => s.ids);
  const remove = useWishlistStore((s) => s.remove);
  const clear = useWishlistStore((s) => s.clear);
  const addToBag = useCartStore((s) => s.add);
  const { addToCart } = useProductActions();
  const products = productService.getManySync(ids);

  const moveToCart = (id: string) => {
    const product = products.find((p) => p.id === id);
    if (product && addToCart(product, { color: product.colors[0]?.name })) remove(id);
  };

  const moveAll = () => {
    const available = products.filter((p) => p.availability !== "out_of_stock");
    available.forEach((p) => {
      addToBag(p, { color: p.colors[0]?.name });
      remove(p.id);
    });
    toast.success(`Moved ${pluralize(available.length, "item")} to your bag`);
  };

  return (
    <>
      <Seo title="Your Wishlist" description="Handmade pieces you've saved for later." />
      <PageHeader title="Wishlist" description="Pieces you've fallen for, saved for later." />

      <div className="container-page py-12">
        {products.length === 0 ? (
          <EmptyState
            icon={<Heart />}
            title="Your wishlist is empty"
            description="Tap the heart on any product to save it here for later."
            action={
              <Button asChild size="lg">
                <Link to="/shop">Discover the collection</Link>
              </Button>
            }
          />
        ) : (
          <>
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-muted">{pluralize(products.length, "saved item")}</p>
              <div className="flex gap-3">
                <Button variant="ghost" size="sm" onClick={clear}>
                  Clear wishlist
                </Button>
                <Button size="sm" onClick={moveAll}>
                  <ShoppingBag /> Move all to bag
                </Button>
              </div>
            </div>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-8">
              {products.map((p) => (
                <li key={p.id} className="flex flex-col">
                  <div className="relative">
                    <Link to={`/product/${p.slug}`}>
                      <ProductImage src={p.images[0]} alt={p.name} className="aspect-[4/5] rounded-2xl" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => remove(p.id)}
                      aria-label={`Remove ${p.name} from wishlist`}
                      className="absolute top-3 right-3 grid size-9 place-items-center rounded-full bg-ivory/90 text-ink shadow-sm transition hover:text-danger"
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                  <p className="mt-4 text-[0.7rem] tracking-[0.16em] text-muted uppercase">{categoryName(p.category)}</p>
                  <h2 className="mt-1 font-serif text-[1.05rem] leading-snug">
                    <Link to={`/product/${p.slug}`} className="hover:text-cocoa">
                      {p.name}
                    </Link>
                  </h2>
                  <PriceTag product={p} className="mt-1.5 text-[0.92rem]" />
                  <AvailabilityLabel availability={p.availability} className="mt-2" />
                  <Button
                    variant="secondary"
                    size="sm"
                    className="mt-4"
                    onClick={() => moveToCart(p.id)}
                    disabled={p.availability === "out_of_stock"}
                  >
                    <ShoppingBag /> Move to Bag
                  </Button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </>
  );
}
