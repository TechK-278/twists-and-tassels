import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Banknote, CheckCircle2, Info, ShoppingBag, Smartphone, Truck } from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";
import { useCartStore } from "@/store/cartStore";
import { cartService } from "@/services/cartService";
import { orderService, type PlacedOrder } from "@/services/orderService";
import { indianStates } from "@/data/options";
import { site, whatsappLink } from "@/data/site";
import { checkoutSchema, type CheckoutForm } from "@/utils/validation";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form-controls";
import { ProductImage } from "@/components/shared/ProductImage";
import { EmptyState, InstagramIcon, PageHeader, Seo, WhatsAppIcon } from "@/components/shared/Primitives";
import { OrderTotals } from "@/components/product/OrderSummary";
import { UpiPayment } from "@/components/product/UpiPayment";
import { cn } from "@/utils/cn";
import { formatPrice } from "@/utils/format";

type CheckoutOutput = z.output<typeof checkoutSchema>;

// Read at render time: site.payment is filled from the store settings at start-up.
const paymentOptions = () =>
  [
    { value: "cod", label: "Cash on Delivery", desc: "Pay in cash when your order arrives", icon: Banknote },
    site.payment.upiId
      ? { value: "upi", label: "UPI — pay now", desc: "Scan a QR code or use any UPI app after placing your order", icon: Smartphone }
      : { value: "upi", label: "UPI after confirmation", desc: "We'll share UPI details once we confirm your order", icon: Smartphone },
  ] as const;

interface Confirmation {
  order: PlacedOrder;
  name: string;
  email: string;
  phone: string;
  paymentMethod: "cod" | "upi";
}

export default function CheckoutPage() {
  const items = useCartStore((s) => s.items);
  const clear = useCartStore((s) => s.clear);
  const totals = cartService.totals(items);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutForm, unknown, CheckoutOutput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { state: "", paymentMethod: "cod" },
    mode: "onTouched",
  });
  const payment = watch("paymentMethod");

  const onSubmit = async (values: CheckoutOutput) => {
    try {
      const order = await orderService.placeOrder({ ...values, items });
      setConfirmation({ order, name: values.fullName, email: values.email, phone: values.phone, paymentMethod: values.paymentMethod });
      clear();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    }
  };

  if (confirmation) return <OrderConfirmation {...confirmation} />;

  if (items.length === 0) {
    return (
      <>
        <Seo title="Checkout" />
        <PageHeader title="Checkout" crumbs={[{ label: "Bag", to: "/cart" }]} />
        <EmptyState
          icon={<ShoppingBag />}
          title="Your bag is empty"
          description="Add a few handmade treasures before checking out."
          action={
            <Button asChild size="lg">
              <Link to="/shop">Browse the shop</Link>
            </Button>
          }
        />
      </>
    );
  }

  return (
    <>
      <Seo title="Checkout" description="Complete your Twists & Tassels order." />
      <PageHeader title="Checkout" crumbs={[{ label: "Bag", to: "/cart" }]} />

      <div className="container-page py-10 sm:py-12">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_400px]">
          <div className="space-y-12">
            <FormSection step={1} title="Customer details">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field id="fullName" label="Full name" required error={errors.fullName?.message} className="sm:col-span-2">
                  <Input autoComplete="name" {...register("fullName")} />
                </Field>
                <Field id="email" label="Email" required error={errors.email?.message}>
                  <Input type="email" autoComplete="email" {...register("email")} />
                </Field>
                <Field id="phone" label="Phone number" required error={errors.phone?.message} hint="10-digit mobile number">
                  <Input type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210" {...register("phone")} />
                </Field>
              </div>
            </FormSection>

            <FormSection step={2} title="Delivery address">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field id="address" label="Address" required error={errors.address?.message} className="sm:col-span-2">
                  <Textarea autoComplete="street-address" rows={3} className="min-h-24" placeholder="House no., building, street, area, landmark" {...register("address")} />
                </Field>
                <Field id="city" label="City" required error={errors.city?.message}>
                  <Input autoComplete="address-level2" {...register("city")} />
                </Field>
                <Field id="state" label="State" required error={errors.state?.message}>
                  <Select autoComplete="address-level1" {...register("state")}>
                    <option value="">Select state</option>
                    {indianStates.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field id="pincode" label="Pincode" required error={errors.pincode?.message}>
                  <Input inputMode="numeric" autoComplete="postal-code" maxLength={6} {...register("pincode")} />
                </Field>
                <Field id="notes" label="Order notes (optional)" error={errors.notes?.message} className="sm:col-span-2">
                  <Textarea rows={2} className="min-h-20" placeholder="Gift message, delivery instructions…" {...register("notes")} />
                </Field>
              </div>
              <div className="mt-6 flex gap-3 rounded-2xl bg-ivory p-4 text-sm text-muted">
                <Truck className="size-5 shrink-0 text-cocoa" aria-hidden />
                <p>
                  <span className="font-medium text-ink">Delivery information: </span>
                  {site.shipping.estimatedDispatch}; {site.shipping.madeToOrderNote.toLowerCase()}. Delivery takes{" "}
                  {site.shipping.estimatedDelivery}.
                </p>
              </div>
            </FormSection>

            <FormSection step={3} title="Payment method">
              <fieldset>
                <legend className="sr-only">Choose a payment method</legend>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {paymentOptions().map(({ value, label, desc, icon: Icon }) => (
                    <label
                      key={value}
                      className={cn(
                        "relative flex cursor-pointer flex-col gap-2 rounded-2xl border bg-ivory p-4 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-cocoa/40",
                        payment === value ? "border-cocoa" : "border-line hover:border-cocoa/50",
                      )}
                    >
                      <input type="radio" value={value} className="sr-only" {...register("paymentMethod")} />
                      <Icon className="size-5 text-cocoa" aria-hidden strokeWidth={1.5} />
                      <span className="text-sm font-medium">{label}</span>
                      <span className="text-xs text-muted">{desc}</span>
                      {payment === value && <CheckCircle2 className="absolute top-3 right-3 size-4 text-cocoa" aria-hidden />}
                    </label>
                  ))}
                </div>
                {errors.paymentMethod && (
                  <p role="alert" className="mt-2 text-xs text-danger">
                    {errors.paymentMethod.message}
                  </p>
                )}
              </fieldset>
              <p className="mt-4 flex items-center gap-2 text-xs text-muted">
                <Info className="size-3.5 shrink-0" aria-hidden /> No payment is taken online. We'll contact you to confirm your
                order before it's made and shipped.
              </p>
            </FormSection>
          </div>

          <aside className="lg:sticky lg:top-[calc(var(--header-height)+1.5rem)] lg:self-start" aria-labelledby="checkout-summary">
            <div className="rounded-3xl border border-line bg-ivory p-6 sm:p-8">
              <h2 id="checkout-summary" className="mb-6 text-2xl">
                Order Summary
              </h2>
              <ul className="mb-6 max-h-72 space-y-4 overflow-y-auto pr-1">
                {items.map((i) => (
                  <li key={i.lineId} className="flex gap-4">
                    <div className="relative w-16 shrink-0">
                      <ProductImage src={i.image} alt={i.name} className="aspect-[4/5] rounded-lg" />
                      <span className="absolute -top-2 -right-2 grid size-5 place-items-center rounded-full bg-cocoa text-[0.65rem] text-ivory">
                        {i.quantity}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1 text-sm">
                      <p className="font-serif leading-snug">{i.name}</p>
                      {i.color && <p className="text-xs text-muted">{i.color}</p>}
                    </div>
                    <p className="text-sm">{formatPrice(i.price * i.quantity)}</p>
                  </li>
                ))}
              </ul>
              <div className="border-t border-line pt-6">
                <OrderTotals {...totals} />
              </div>
              <Button type="submit" size="lg" className="mt-6 w-full" loading={isSubmitting}>
                {isSubmitting ? "Placing your order…" : "Place Order"}
              </Button>
              <p className="mt-3 text-center text-xs text-muted">Final prices are confirmed when you place your order.</p>
              <Button asChild variant="link" className="mt-2 w-full">
                <Link to="/cart">Back to bag</Link>
              </Button>
            </div>
          </aside>
        </form>
      </div>
    </>
  );
}

function FormSection({ step, title, children }: { step: number; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={`step-${step}`}>
      <h2 id={`step-${step}`} className="mb-6 flex items-center gap-3 text-2xl">
        <span className="grid size-8 place-items-center rounded-full border border-cocoa font-sans text-sm text-cocoa">{step}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function OrderConfirmation({ order, name, email, phone, paymentMethod }: Confirmation) {
  const wa = whatsappLink(`Hi! I just placed order ${order.reference} on Twists & Tassels.`);
  return (
    <>
      <Seo title="Order Placed" />
      <section className="container-page py-16 sm:py-24">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-xl text-center"
        >
          <div className="mx-auto grid size-20 place-items-center rounded-full bg-sage-soft text-cocoa">
            <CheckCircle2 className="size-9" strokeWidth={1.4} aria-hidden />
          </div>
          <p className="eyebrow mt-8">Thank you, {name.split(" ")[0]}!</p>
          <h1 className="mt-2 text-3xl sm:text-4xl">Your order has been placed</h1>
          <p className="mt-4 text-muted">
            Order number <strong className="font-medium text-ink">{order.reference}</strong>. We'll contact you at{" "}
            <span className="text-ink">{phone}</span> or <span className="text-ink">{email}</span> to confirm the details
            {paymentMethod === "upi" && !order.upi ? " and share UPI payment details" : ""}.
          </p>
          <p className="mt-2 text-sm text-muted">
            Payment: {paymentMethod === "cod" ? "Cash on Delivery" : order.upi ? "UPI" : "UPI after confirmation"}. Please keep your order number handy.
          </p>

          {order.upi && <UpiPayment reference={order.reference} amount={order.total} phone={phone} upiId={order.upi.upiId} payeeName={order.upi.payeeName} />}

          <div className="mt-10 rounded-3xl border border-line bg-ivory p-6 text-left">
            <ul className="divide-y divide-line">
              {order.items.map((i, idx) => (
                <li key={`${i.productId}-${idx}`} className="flex justify-between gap-4 py-3 text-sm">
                  <span>
                    {i.name} <span className="text-muted">× {i.quantity}</span>
                    {i.color && <span className="block text-xs text-muted">{i.color}</span>}
                  </span>
                  <span>{formatPrice(i.price * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 space-y-1 border-t border-line pt-3 text-sm">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Shipping</span>
                <span>{order.shipping === 0 ? "Free" : formatPrice(order.shipping)}</span>
              </div>
              <div className="flex justify-between pt-1 font-medium">
                <span>Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link to="/shop">Continue shopping</Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              {wa ? (
                <a href={wa} target="_blank" rel="noreferrer">
                  <WhatsAppIcon /> Message us on WhatsApp
                </a>
              ) : (
                <a href={site.instagram.url} target="_blank" rel="noreferrer">
                  <InstagramIcon /> Message us on Instagram
                </a>
              )}
            </Button>
          </div>
        </motion.div>
      </section>
    </>
  );
}
