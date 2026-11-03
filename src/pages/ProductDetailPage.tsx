import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { HandHeart, Heart, PackageCheck, Palette, Share2, Truck } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/types";
import { getCategory } from "@/data/categories";
import { site } from "@/data/site";
import { productService } from "@/services/productService";
import { useAsync } from "@/hooks/useAsync";
import { useProductActions } from "@/hooks/useProductActions";
import { useWishlistStore } from "@/store/wishlistStore";
import { MAX_QTY } from "@/store/cartStore";
import { Button } from "@/components/ui/button";
import { Field, Textarea } from "@/components/ui/form-controls";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ProductImage } from "@/components/shared/ProductImage";
import { Breadcrumbs, Seo, SectionHeading } from "@/components/shared/Primitives";
import { AvailabilityLabel, ColorSwatches, PriceTag, ProductBadges, QuantitySelector } from "@/components/product/ProductBits";
import { ProductGrid, ProductGridSkeleton } from "@/components/product/ProductCard";
import { cn } from "@/utils/cn";
import NotFoundPage from "./NotFoundPage";

export default function ProductDetailPage() {
  const { id = "" } = useParams();
  const { data: product, loading, error, retry } = useAsync(() => productService.get(id), [id]);

  if (loading) return <DetailSkeleton />;
  if (error)
    return (
      <div className="container-page py-24 text-center">
        <p className="text-muted">We couldn't load this product.</p>
        <Button className="mt-6" onClick={retry}>
          Try again
        </Button>
      </div>
    );
  if (!product) return <NotFoundPage title="Product not found" message="This piece may have been moved or is no longer available." />;

  return <ProductDetail key={product.id} product={product} />;
}

function ProductDetail({ product }: { product: Product }) {
  const navigate = useNavigate();
  const category = getCategory(product.category);
  const wished = useWishlistStore((s) => s.ids.includes(product.id));
  const { addToCart, toggleWishlist } = useProductActions();

  const [activeImage, setActiveImage] = useState(0);
  const [color, setColor] = useState(product.colors[0]?.name);
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");
  const unavailable = product.availability === "out_of_stock";

  const related = useAsync(() => productService.related(product, 4), [product.id]);

  const handleAdd = () => addToCart(product, { quantity: qty, color, customization: note });
  const handleBuyNow = () => {
    if (addToCart(product, { quantity: qty, color, customization: note })) navigate("/checkout");
  };

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: product.name, url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied to clipboard");
      }
    } catch {
      /* user cancelled */
    }
  };

  const images = product.images.length ? product.images : [""];

  return (
    <>
      <Seo title={product.name} description={product.shortDescription} />

      <div className="container-page pt-8">
        <Breadcrumbs
          crumbs={[
            { label: "Home", to: "/" },
            { label: "Shop", to: "/shop" },
            ...(category ? [{ label: category.name, to: `/category/${category.slug}` }] : []),
            { label: product.name },
          ]}
        />
      </div>

      <section className="container-page grid grid-cols-1 gap-10 py-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16 lg:py-12">
        {/* Gallery */}
        <div className="flex flex-col-reverse gap-4 sm:flex-row lg:sticky lg:top-[calc(var(--header-height)+1.5rem)] lg:self-start">
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto sm:w-20 sm:flex-col sm:overflow-visible" role="tablist" aria-label="Product images">
              {images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  role="tab"
                  aria-selected={i === activeImage}
                  aria-label={`Show image ${i + 1} of ${images.length}`}
                  onClick={() => setActiveImage(i)}
                  className={cn(
                    "w-16 shrink-0 overflow-hidden rounded-xl ring-offset-2 ring-offset-cream transition sm:w-full",
                    i === activeImage ? "ring-1 ring-cocoa" : "opacity-70 hover:opacity-100",
                  )}
                >
                  <ProductImage src={src} alt="" className="aspect-[4/5]" />
                </button>
              ))}
            </div>
          )}
          <div className="relative flex-1">
            <AnimatePresence mode="wait">
              <motion.div key={activeImage} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <ProductImage
                  src={images[activeImage]}
                  alt={`${product.name}${images.length > 1 ? ` — image ${activeImage + 1}` : ""}`}
                  priority
                  className="aspect-[4/5] w-full rounded-3xl"
                />
              </motion.div>
            </AnimatePresence>
            <ProductBadges product={product} className="absolute top-4 left-4" />
          </div>
        </div>

        {/* Info */}
        <div>
          {category && (
            <Link to={`/category/${category.slug}`} className="text-[0.72rem] tracking-[0.18em] text-muted uppercase hover:text-cocoa">
              {category.displayName}
            </Link>
          )}
          <h1 className="mt-2 text-3xl sm:text-4xl">{product.name}</h1>
          <PriceTag product={product} className="mt-4 text-xl" />
          <p className="mt-1 text-xs text-muted">Price in INR · Shipping calculated at checkout</p>
          <AvailabilityLabel availability={product.availability} className="mt-4" />
          <p className="mt-6 leading-relaxed text-muted">{product.description}</p>

          {product.colors.length > 0 && (
            <div className="mt-8">
              <p className="mb-3 text-sm font-medium">
                Colour: <span className="font-normal text-muted">{color}</span>
              </p>
              <ColorSwatches colors={product.colors} value={color} onChange={setColor} name={product.name} />
            </div>
          )}

          {product.customizable && (
            <div className="mt-8">
              {product.customizationOptions && (
                <div className="mb-3 flex flex-wrap gap-2">
                  {product.customizationOptions.map((o) => (
                    <span key={o} className="rounded-full bg-blush-soft px-3 py-1 text-xs text-ink">
                      {o}
                    </span>
                  ))}
                </div>
              )}
              <Field id="customization" label="Personalisation note (optional)" hint="Names, colour changes or special requests. We'll confirm details with you.">
                <Textarea
                  value={note}
                  maxLength={200}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Please stitch the name 'Riya' on the pot"
                  className="min-h-20"
                />
              </Field>
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <QuantitySelector value={qty} onChange={setQty} max={MAX_QTY} />
            <Button size="lg" className="min-w-44 flex-1" onClick={handleAdd} disabled={unavailable}>
              {unavailable ? "Currently unavailable" : "Add to Bag"}
            </Button>
            <Button
              variant="secondary"
              size="icon"
              className="size-12"
              onClick={() => toggleWishlist(product)}
              aria-label={wished ? "Remove from wishlist" : "Save to wishlist"}
              aria-pressed={wished}
            >
              <Heart key={String(wished)} className={cn(wished && "animate-[pop_.45s_ease-out] fill-current")} />
            </Button>
          </div>
          <Button variant="soft" size="lg" className="mt-3 w-full" onClick={handleBuyNow} disabled={unavailable}>
            Buy Now
          </Button>
          <button type="button" onClick={share} className="mt-2 inline-flex items-center gap-2 py-2 text-sm text-muted hover:text-cocoa">
            <Share2 className="size-4" aria-hidden /> Share this piece
          </button>

          <ul className="mt-8 grid grid-cols-3 gap-3 rounded-2xl bg-ivory px-2 py-5 text-center text-xs text-muted">
            <li className="flex flex-col items-center gap-2">
              <HandHeart className="size-5 text-cocoa" strokeWidth={1.5} aria-hidden /> Handmade by Hetvi
            </li>
            <li className="flex flex-col items-center gap-2">
              <Palette className="size-5 text-cocoa" strokeWidth={1.5} aria-hidden /> Custom colours
            </li>
            <li className="flex flex-col items-center gap-2">
              <PackageCheck className="size-5 text-cocoa" strokeWidth={1.5} aria-hidden /> Packed with care
            </li>
          </ul>

          <Accordion type="multiple" defaultValue={["details"]} className="mt-2">
            <AccordionItem value="details">
              <AccordionTrigger>Product details</AccordionTrigger>
              <AccordionContent>
                <ul className="list-disc space-y-1 pl-5">
                  {product.details.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="delivery">
              <AccordionTrigger>
                <span className="flex items-center gap-2">
                  <Truck className="size-4 text-cocoa" aria-hidden /> Delivery information
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <p>
                  {product.availability === "made_to_order" ? site.shipping.madeToOrderNote : site.shipping.estimatedDispatch}. Delivery
                  usually takes {site.shipping.estimatedDelivery}.
                </p>
                <p className="mt-2">
                  Free shipping on orders above ₹{site.shipping.freeShippingThreshold.toLocaleString("en-IN")}.{" "}
                  <Link to="/shipping-policy" className="text-cocoa underline-offset-4 hover:underline">
                    Shipping policy
                  </Link>
                </p>
                <p className="mt-2 text-xs italic">Delivery timelines shown are placeholders until shipping partners are finalised.</p>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="handmade">
              <AccordionTrigger>About handmade products</AccordionTrigger>
              <AccordionContent>
                <p>
                  Every piece is crocheted by hand, so small variations in size, shade and stitch are natural and make each
                  one unique. Colours may look slightly different on different screens.
                </p>
                <p className="mt-2">
                  <strong className="font-medium text-ink">Care:</strong> dust gently, spot-clean with cold water if needed and air-dry flat. Do
                  not machine wash.
                </p>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      <section className="section border-t border-line bg-ivory" aria-labelledby="related-heading">
        <div className="container-page">
          <SectionHeading eyebrow="You may also love" title={<span id="related-heading">Related Pieces</span>} />
          {related.loading ? <ProductGridSkeleton count={4} /> : <ProductGrid products={related.data ?? []} className="md:max-lg:[&>*:nth-child(n+4)]:hidden" />}
        </div>
      </section>
    </>
  );
}

function DetailSkeleton() {
  return (
    <div className="container-page grid grid-cols-1 animate-shimmer gap-10 py-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16" aria-busy="true" aria-label="Loading product">
      <div className="aspect-[4/5] rounded-3xl bg-blush-soft" />
      <div className="space-y-4">
        <div className="h-3 w-24 bg-line" />
        <div className="h-9 w-3/4 bg-line" />
        <div className="h-6 w-24 bg-line" />
        <div className="h-24 w-full bg-line" />
        <div className="h-12 w-full bg-line" />
      </div>
    </div>
  );
}
