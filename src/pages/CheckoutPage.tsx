import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Banknote, CheckCircle2, CreditCard, Lock, ShoppingBag, Smartphone, Truck } from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";
import type { CartItem } from "@/types";
import { useCartStore } from "@/store/cartStore";
import { cartService } from "@/services/cartService";
import { orderService } from "@/services/orderService";
import { indianStates } from "@/data/options";
import { site } from "@/data/site";
import { checkoutSchema, type CheckoutForm } from "@/utils/validation";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form-controls";
import { ProductImage } from "@/components/shared/ProductImage";
import { DemoNotice, EmptyState, InstagramIcon, PageHeader, Seo } from "@/components/shared/Primitives";
import { OrderTotals } from "@/components/product/OrderSummary";
import { cn } from "@/utils/cn";
import { formatPrice } from "@/utils/format";

type CheckoutOutput = z.output<typeof checkoutSchema>;

const paymentOptions = [
  { value: "upi", label: "UPI", desc: "Google Pay, PhonePe, Paytm", icon: Smartphone },
  { value: "card", label: "Credit / Debit Card", desc: "Visa, Mastercard, RuPay", icon: CreditCard },
  { value: "cod", label: "Cash on Delivery", desc: "Pay when it arrives", icon: Banknote },
] as const;

interface Confirmation {
  reference: string;
  name: string;
  email: string;
  items: CartItem[];
  total: number;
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
    defaultValues: { state: "", paymentMethod: "upi" },
    mode: "onTouched",
  });
  const payment = watch("paymentMethod");

  const onSubmit = async (values: CheckoutOutput) => {
    try {
      const result = await orderService.placeDemoOrder({ ...values, items, ...totals });
      setConfirmation({ reference: result.reference, name: values.fullName, email: values.email, items, total: totals.total });
      clear();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      toast.error("Something went wrong. Please try again.");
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
        <DemoNotice className="mb-10">
          <strong className="font-medium">Demo checkout.</strong> This is a preview of the checkout experience. No payment
          will be collected and no real order will be created. To order now, please{" "}
          <a href={site.instagram.url} target="_blank" rel="noreferrer" className="text-cocoa underline">
            DM us on Instagram
          </a>
          .
        </DemoNotice>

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
                  {site.shipping.estimatedDelivery}. <span className="italic">(Placeholder timelines.)</span>
                </p>
              </div>
            </FormSection>

            <FormSection step={3} title="Payment method">
              <fieldset>
                <legend className="sr-only">Choose a payment method</legend>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {paymentOptions.map(({ value, label, desc, icon: Icon }) => (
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
                <Lock className="size-3.5" aria-hidden /> Payment selection is for preview only — no payment details are requested or
                processed.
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
                {isSubmitting ? "Placing demo order…" : "Place Demo Order"}
              </Button>
              <p className="mt-3 text-center text-xs text-muted">No payment will be taken.</p>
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

function OrderConfirmation({ reference, name, email, items, total }: Confirmation) {
  return (
    <>
      <Seo title="Demo Order Confirmed" />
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
          <h1 className="mt-2 text-3xl sm:text-4xl">Your demo order is confirmed</h1>
          <p className="mt-4 text-muted">
            Demo reference <strong className="font-medium text-ink">{reference}</strong>. In the live store, a confirmation would be
            sent to <span className="text-ink">{email}</span>.
          </p>
          <DemoNotice className="mt-8 text-left">
            This was a simulated order: <strong className="font-medium">no payment was taken and no real order was placed.</strong>{" "}
            To buy these pieces, please message us on Instagram with your demo reference.
          </DemoNotice>

          <div className="mt-10 rounded-3xl border border-line bg-ivory p-6 text-left">
            <ul className="divide-y divide-line">
              {items.map((i) => (
                <li key={i.lineId} className="flex justify-between gap-4 py-3 text-sm">
                  <span>
                    {i.name} <span className="text-muted">× {i.quantity}</span>
                  </span>
                  <span>{formatPrice(i.price * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex justify-between border-t border-line pt-3 font-medium">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>

          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild size="lg">
              <a href={site.instagram.url} target="_blank" rel="noreferrer">
                <InstagramIcon /> Order via Instagram
              </a>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link to="/shop">Continue shopping</Link>
            </Button>
          </div>
        </motion.div>
      </section>
    </>
  );
}
