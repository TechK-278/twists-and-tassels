import { useState } from "react";
import { Link } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { CheckCircle2, MessageCircleHeart, Palette, PencilRuler, Sparkles, Truck } from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";
import { customOrderService } from "@/services/customOrderService";
import { budgetRanges, customProductTypes, occasions } from "@/data/options";
import { site } from "@/data/site";
import { customOrderSchema, type CustomOrderForm } from "@/utils/validation";
import { daysFromToday } from "@/utils/date";
import { DateField } from "@/components/ui/date-field";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form-controls";
import { ImageUploadField } from "@/components/shared/ImageUploadField";
import { ProductImage } from "@/components/shared/ProductImage";
import { DemoNotice, PageHeader, Reveal, SectionHeading, Seo } from "@/components/shared/Primitives";

type Output = z.output<typeof customOrderSchema>;

const steps = [
  { icon: MessageCircleHeart, title: "Share your idea", text: "Tell us what you'd love, the occasion, colours and budget." },
  { icon: PencilRuler, title: "We plan it together", text: "We'll reply to confirm the design, price and timeline." },
  { icon: Palette, title: "Handmade for you", text: "Your piece is crocheted stitch by stitch, with progress updates." },
  { icon: Truck, title: "Wrapped & delivered", text: "Carefully packed and sent to you or your loved one." },
];

const inspiration = [
  { src: "/images/products/personalised-tulip-pot-2.jpg", label: "Name on a pot" },
  { src: "/images/products/sunflower-chick-bouquet-3.jpg", label: "Themed bouquets" },
  { src: "/images/products/initial-flower-phone-charm-2.jpg", label: "Initial charms" },
  { src: "/images/products/purple-laddu-gopal-poshak-1.jpg", label: "Poshak to size" },
];

export default function CustomOrdersPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [reference, setReference] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CustomOrderForm, unknown, Output>({
    resolver: zodResolver(customOrderSchema),
    defaultValues: { productType: "", occasion: "", budget: "", deliveryDate: "" },
    mode: "onTouched",
  });

  const onSubmit = async (values: Output) => {
    try {
      const result = await customOrderService.submit({ ...values, referenceImages: files.map((f) => f.name) }, files);
      setReference(result.reference);
      reset();
      setFiles([]);
      document.getElementById("request-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch {
      toast.error("We couldn't send your request. Please try again.");
    }
  };

  return (
    <>
      <Seo
        title="Custom Crochet Orders"
        description="Request a personalised handmade crochet creation — bouquets, name gifts, idols, bags and more, made just for you."
      />
      <PageHeader
        eyebrow="Made just for you"
        title="Custom Orders"
        description="Dream it, and we'll crochet it. Share your idea and we'll create a one-of-a-kind piece in your colours, for your occasion."
        image="/images/products/personalised-tulip-pot-1.jpg"
      />

      <section className="section bg-ivory" aria-labelledby="how-heading">
        <div className="container-page">
          <SectionHeading eyebrow="How it works" title={<span id="how-heading">From Idea to Heirloom</span>} />
          <ol className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.06}>
                <li className="relative text-center">
                  <div className="mx-auto mb-4 grid size-14 place-items-center rounded-full border border-line bg-cream text-cocoa">
                    <Icon className="size-6" strokeWidth={1.4} aria-hidden />
                  </div>
                  <h3 className="text-lg">{title}</h3>
                  <p className="mx-auto mt-2 max-w-[15rem] text-sm text-muted">{text}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="section" id="request-form" aria-labelledby="form-heading">
        <div className="container-page grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:gap-16">
          <div>
            <p className="eyebrow">Inspiration</p>
            <h2 className="mt-2 text-3xl">Pieces we've personalised</h2>
            <p className="mt-4 text-muted">
              Colour changes, names, themes, sizes — most of our designs can be adapted, and we love completely new ideas too.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-3">
              {inspiration.map((p) => (
                <figure key={p.src}>
                  <ProductImage src={p.src} alt={p.label} className="aspect-square rounded-2xl" />
                  <figcaption className="mt-2 font-accent text-base text-cocoa italic">{p.label}</figcaption>
                </figure>
              ))}
            </div>
          </div>

          <div className="rounded-[2rem] border border-line bg-ivory p-6 sm:p-10">
            {reference ? (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="py-8 text-center" role="status">
                <div className="mx-auto grid size-16 place-items-center rounded-full bg-sage-soft text-cocoa">
                  <CheckCircle2 className="size-8" strokeWidth={1.4} aria-hidden />
                </div>
                <h2 className="mt-6 text-3xl">Request received!</h2>
                <p className="mt-3 text-muted">
                  Thank you for sharing your idea. Your demo reference is{" "}
                  <strong className="font-medium text-ink">{reference}</strong>.
                </p>
                <DemoNotice className="mt-6 text-left">
                  Demo mode: your request was saved in this browser only. To make sure we see it, please also send your idea to
                  us on{" "}
                  <a href={site.instagram.url} target="_blank" rel="noreferrer" className="text-cocoa underline">
                    Instagram {site.instagram.handle}
                  </a>
                  .
                </DemoNotice>
                <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                  <Button onClick={() => setReference(null)}>Submit another request</Button>
                  <Button asChild variant="secondary">
                    <Link to="/shop">Browse the shop</Link>
                  </Button>
                </div>
              </motion.div>
            ) : (
              <>
                <h2 id="form-heading" className="flex items-center gap-2 text-3xl">
                  Request a Custom Creation <Sparkles className="size-5 text-cocoa" aria-hidden />
                </h2>
                <p className="mt-2 text-sm text-muted">Fields marked * are required. We'll get back to you to confirm everything before you pay.</p>

                <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Field id="co-name" label="Your name" required error={errors.name?.message}>
                    <Input autoComplete="name" {...register("name")} />
                  </Field>
                  <Field id="co-phone" label="Phone number" required error={errors.phone?.message}>
                    <Input type="tel" inputMode="tel" autoComplete="tel" {...register("phone")} />
                  </Field>
                  <Field id="co-email" label="Email" required error={errors.email?.message} className="sm:col-span-2">
                    <Input type="email" autoComplete="email" {...register("email")} />
                  </Field>
                  <Field id="co-type" label="Product type" required error={errors.productType?.message}>
                    <Select {...register("productType")}>
                      <option value="">Select a product</option>
                      {customProductTypes.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </Select>
                  </Field>
                  <Field id="co-occasion" label="Occasion" required error={errors.occasion?.message}>
                    <Select {...register("occasion")}>
                      <option value="">Select an occasion</option>
                      {occasions.map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </Select>
                  </Field>
                  <Field id="co-color" label="Preferred colour(s)" required error={errors.preferredColor?.message}>
                    <Input placeholder="e.g. Blush pink & ivory" {...register("preferredColor")} />
                  </Field>
                  <Field id="co-budget" label="Budget range" required error={errors.budget?.message}>
                    <Select {...register("budget")}>
                      <option value="">Select a budget</option>
                      {budgetRanges.map((b) => (
                        <option key={b}>{b}</option>
                      ))}
                    </Select>
                  </Field>
                  <Controller
                    control={control}
                    name="deliveryDate"
                    render={({ field }) => (
                      <Field
                        id="co-date"
                        label="Required delivery date"
                        required
                        error={errors.deliveryDate?.message}
                        hint="Format DD/MM/YYYY · please allow at least 7 days for handmade pieces"
                        className="sm:col-span-2"
                      >
                        <DateField
                          name={field.name}
                          value={field.value ?? ""}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                          ref={field.ref}
                          min={daysFromToday(7)}
                        />
                      </Field>
                    )}
                  />
                  <Field
                    id="co-details"
                    label="Customisation details"
                    required
                    error={errors.details?.message}
                    hint="Describe size, names or text, style, and anything else that matters to you."
                    className="sm:col-span-2"
                  >
                    <Textarea rows={5} placeholder="I'd love a small bouquet of lavender tulips with my mom's name on the wrap…" {...register("details")} />
                  </Field>
                  <div className="sm:col-span-2">
                    <ImageUploadField files={files} onChange={setFiles} />
                  </div>
                  <div className="sm:col-span-2">
                    <Button type="submit" size="lg" className="w-full sm:w-auto" loading={isSubmitting}>
                      {isSubmitting ? "Sending…" : "Send My Request"}
                    </Button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
