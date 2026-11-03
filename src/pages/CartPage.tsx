import { Link } from "react-router-dom";
import { ArrowLeft, ShoppingBag, Trash2, Truck } from "lucide-react";
import { toast } from "sonner";
import { useCartStore, MAX_QTY } from "@/store/cartStore";
import { cartService } from "@/services/cartService";
import { site } from "@/data/site";
import { Button } from "@/components/ui/button";
import { ProductImage } from "@/components/shared/ProductImage";
import { EmptyState, PageHeader, Seo } from "@/components/shared/Primitives";
import { QuantitySelector } from "@/components/product/ProductBits";
import { OrderTotals } from "@/components/product/OrderSummary";
import { formatPrice, pluralize } from "@/utils/format";

export default function CartPage() {
  const items = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const remove = useCartStore((s) => s.remove);
  const restore = useCartStore((s) => s.restore);
  const totals = cartService.totals(items);
  const count = items.reduce((n, i) => n + i.quantity, 0);

  const handleRemove = (lineId: string) => {
    const item = items.find((i) => i.lineId === lineId);
    remove(lineId);
    if (item) {
      toast("Removed from bag", {
        description: item.name,
        action: { label: "Undo", onClick: () => restore(item) },
      });
    }
  };

  return (
    <>
      <Seo title="Your Bag" description="Review the handmade pieces in your shopping bag." />
      <PageHeader title="Shopping Bag" crumbs={[{ label: "Shop", to: "/shop" }]} />

      <div className="container-page py-12">
        {items.length === 0 ? (
          <EmptyState
            icon={<ShoppingBag />}
            title="Your bag is empty"
            description="Looks like you haven't added any handmade treasures yet."
            action={
              <Button asChild size="lg">
                <Link to="/shop">Start shopping</Link>
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_380px]">
            <section aria-labelledby="bag-items">
              <h2 id="bag-items" className="sr-only">
                Items in your bag
              </h2>
              <p className="mb-4 text-sm text-muted">{pluralize(count, "item")}</p>
              <ul className="divide-y divide-line border-y border-line">
                {items.map((item) => (
                  <li key={item.lineId} className="flex gap-4 py-6 sm:gap-6">
                    <Link to={`/product/${item.slug}`} className="w-24 shrink-0 sm:w-32">
                      <ProductImage src={item.image} alt={item.name} className="aspect-[4/5] rounded-xl" />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex justify-between gap-4">
                        <div className="min-w-0">
                          <h3 className="font-serif text-lg leading-snug">
                            <Link to={`/product/${item.slug}`} className="hover:text-cocoa">
                              {item.name}
                            </Link>
                          </h3>
                          {item.color && <p className="mt-1 text-sm text-muted">Colour: {item.color}</p>}
                          {item.customization && (
                            <p className="mt-1 line-clamp-2 text-sm text-muted">Note: “{item.customization}”</p>
                          )}
                          <p className="mt-1 text-sm text-muted sm:hidden">{formatPrice(item.price)} each</p>
                        </div>
                        <p className="shrink-0 font-medium">{formatPrice(item.price * item.quantity)}</p>
                      </div>
                      <div className="mt-auto flex items-center justify-between pt-4">
                        <QuantitySelector
                          value={item.quantity}
                          onChange={(n) => updateQuantity(item.lineId, n)}
                          max={MAX_QTY}
                          size="sm"
                          label={`Quantity for ${item.name}`}
                        />
                        <button
                          type="button"
                          onClick={() => handleRemove(item.lineId)}
                          className="inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-danger"
                          aria-label={`Remove ${item.name} from bag`}
                        >
                          <Trash2 className="size-4" aria-hidden /> <span className="max-sm:sr-only">Remove</span>
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              <Button asChild variant="link" className="mt-6">
                <Link to="/shop">
                  <ArrowLeft /> Continue shopping
                </Link>
              </Button>
            </section>

            <aside aria-labelledby="summary-heading" className="lg:sticky lg:top-[calc(var(--header-height)+1.5rem)] lg:self-start">
              <div className="rounded-3xl border border-line bg-ivory p-6 sm:p-8">
                <h2 id="summary-heading" className="mb-6 text-2xl">
                  Order Summary
                </h2>
                <OrderTotals {...totals} />
                <div className="mt-6 flex gap-3 rounded-xl bg-cream p-3 text-xs text-muted">
                  <Truck className="size-4 shrink-0 text-cocoa" aria-hidden />
                  <span>
                    Estimated delivery: {site.shipping.estimatedDelivery}. Made-to-order pieces need extra crafting time.
                  </span>
                </div>
                <Button asChild size="lg" className="mt-6 w-full">
                  <Link to="/checkout">Proceed to Checkout</Link>
                </Button>
                <Button asChild variant="link" className="mt-4 w-full">
                  <Link to="/shop">Continue Shopping</Link>
                </Button>
              </div>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
