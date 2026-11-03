import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { CalendarDays, Check, CheckCircle2, Clock, IndianRupee, MapPin, Package, Sparkles, Users } from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";
import type { Workshop } from "@/types";
import { workshopHighlights } from "@/data/workshops";
import { faqGroups } from "@/data/content";
import { site } from "@/data/site";
import { workshopService } from "@/services/workshopService";
import { useAsync } from "@/hooks/useAsync";
import { useHashScroll } from "@/hooks/useHashScroll";
import { workshopRegistrationSchema, type WorkshopRegistrationForm } from "@/utils/validation";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form-controls";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ProductImage } from "@/components/shared/ProductImage";
import { DemoNotice, PageHeader, Reveal, SectionHeading, Seo } from "@/components/shared/Primitives";
import { formatPrice } from "@/utils/format";

type Output = z.output<typeof workshopRegistrationSchema>;

export default function WorkshopsPage() {
  const { data: workshops = [], loading } = useAsync(() => workshopService.list(), []);
  const upcoming = workshops.filter((w) => w.status === "upcoming");
  const past = workshops.filter((w) => w.status === "past");
  const [selected, setSelected] = useState<string>("");
  useHashScroll(!loading);

  const chooseWorkshop = (id: string) => {
    setSelected(id);
    document.getElementById("register")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <Seo
        title="Crochet Workshops"
        description="Beginner-friendly crochet workshops by Twists & Tassels. Learn to crochet flowers, bags and amigurumi — all materials included."
      />
      <PageHeader
        eyebrow="Learn the craft"
        title="Crochet Workshops"
        description="Warm, beginner-friendly sessions where you learn real crochet skills and take home something you made with your own hands."
        image="/images/banners/workshop-handbag-poster-2.jpg"
      />

      {/* Highlights */}
      <section className="border-b border-line bg-ivory py-12">
        <ul className="container-page grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {workshopHighlights.map((h) => (
            <li key={h.title} className="flex gap-3">
              <Check className="mt-1 size-5 shrink-0 text-sage" aria-hidden />
              <div>
                <h2 className="font-serif text-lg">{h.title}</h2>
                <p className="mt-1 text-sm text-muted">{h.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Upcoming */}
      <section className="section" aria-labelledby="upcoming-heading">
        <div className="container-page">
          <SectionHeading
            eyebrow="Upcoming"
            title={<span id="upcoming-heading">Upcoming Workshops</span>}
            description="Dates, venues and fees are announced on Instagram. Register your interest and we'll reach out as soon as details are confirmed."
          />
          {loading ? (
            <div className="grid grid-cols-1 animate-shimmer gap-8 md:grid-cols-2">
              <div className="h-96 rounded-[2rem] bg-blush-soft" />
              <div className="h-96 rounded-[2rem] bg-blush-soft" />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              {upcoming.map((w) => (
                <WorkshopCard key={w.id} workshop={w} onRegister={() => chooseWorkshop(w.id)} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Past */}
      {past.map((w) => (
        <section key={w.id} className="section rounded-[2.5rem] bg-sage-soft mx-3 sm:mx-4 sm:rounded-[4rem]" aria-labelledby={`past-${w.id}`}>
          <div className="container-page grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="grid grid-cols-2 gap-4">
              <ProductImage src={w.poster} alt={`${w.title} poster`} className="aspect-[4/5] rounded-3xl" />
              {w.gallery?.[0] && <ProductImage src={w.gallery[0]} alt={`${w.title} information poster`} className="mt-10 aspect-[4/5] rounded-3xl" />}
            </div>
            <Reveal>
              <p className="eyebrow">Past workshop</p>
              <h2 id={`past-${w.id}`} className="mt-2 text-3xl sm:text-4xl">
                {w.title}
              </h2>
              <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
                <li className="flex items-center gap-1.5">
                  <CalendarDays className="size-4" aria-hidden /> {w.date}
                </li>
                <li className="flex items-center gap-1.5">
                  <MapPin className="size-4" aria-hidden /> {w.location}
                </li>
              </ul>
              <p className="mt-5 text-muted">{w.summary}</p>
              <h3 className="mt-8 text-lg">What participants learned</h3>
              <ul className="mt-3 space-y-2">
                {w.learn.map((l) => (
                  <li key={l} className="flex gap-2.5 text-sm">
                    <Check className="mt-0.5 size-4 shrink-0 text-cocoa" aria-hidden /> {l}
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-sm text-muted">
                Missed it? Follow{" "}
                <a href={site.instagram.url} target="_blank" rel="noreferrer" className="text-cocoa underline-offset-4 hover:underline">
                  {site.instagram.handle}
                </a>{" "}
                for the next one.
              </p>
            </Reveal>
          </div>
        </section>
      ))}

      {/* Registration */}
      <section id="register" className="section scroll-mt-24" aria-labelledby="register-heading">
        <div className="container-page grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-16">
          <div>
            <p className="eyebrow">Save your seat</p>
            <h2 id="register-heading" className="mt-2 text-3xl sm:text-4xl">
              Register Your Interest
            </h2>
            <p className="mt-4 text-muted">
              Fill in the form and we'll contact you with the date, venue and fee as soon as the next workshop is confirmed.
              Registering here doesn't require any payment.
            </p>
            <ProductImage src="/images/products/purple-yellow-flower-pot-5.jpg" alt="Crochet blossom pot — the kind of piece you'll learn to make" className="mt-8 aspect-[4/3] rounded-3xl" />
          </div>
          <RegistrationForm workshops={upcoming} selected={selected} onSelect={setSelected} />
        </div>
      </section>

      {/* FAQ */}
      <section className="section bg-ivory" aria-labelledby="ws-faq">
        <div className="container-page max-w-3xl">
          <SectionHeading eyebrow="Questions" title={<span id="ws-faq">Workshop FAQ</span>} />
          <Accordion type="single" collapsible>
            {(faqGroups.find((g) => g.title === "Workshops")?.items ?? []).map((f) => (
              <AccordionItem key={f.question} value={f.question}>
                <AccordionTrigger>{f.question}</AccordionTrigger>
                <AccordionContent>{f.answer}</AccordionContent>
              </AccordionItem>
            ))}
            <AccordionItem value="age">
              <AccordionTrigger>Is there a minimum age?</AccordionTrigger>
              <AccordionContent>Details to be confirmed for each workshop. [Placeholder — set your age policy.]</AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>
    </>
  );
}

function WorkshopCard({ workshop: w, onRegister }: { workshop: Workshop; onRegister: () => void }) {
  return (
    <Reveal>
      <article className="flex h-full flex-col overflow-hidden rounded-[2rem] border border-line bg-ivory transition duration-500 mouse:hover:-translate-y-1 mouse:hover:shadow-[0_28px_48px_-32px_rgba(69,53,47,0.5)]">
        <div className="relative">
          <ProductImage src={w.poster} alt={`${w.title} workshop`} className="aspect-[16/10]" />
          <span className="absolute top-4 left-4 rounded-full bg-ivory px-3 py-1 text-[0.68rem] font-medium tracking-[0.14em] uppercase">{w.level}</span>
          {w.isPlaceholder && (
            <span className="absolute top-4 right-4 rounded-full bg-lavender px-3 py-1 text-[0.68rem] font-medium tracking-[0.1em] text-ink uppercase">
              Details to be confirmed
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col p-6 sm:p-8">
          <h3 className="text-2xl">{w.title}</h3>
          <p className="mt-3 text-sm text-muted">{w.summary}</p>
          <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <Detail icon={CalendarDays} label="Date" value={w.date} />
            <Detail icon={Clock} label="Duration" value={w.duration} />
            <Detail icon={MapPin} label="Location" value={w.location} />
            <Detail icon={IndianRupee} label="Fee" value={w.fee != null ? formatPrice(w.fee) : "To be announced"} />
            <Detail
              icon={Users}
              label="Seats"
              value={w.seatsLeft != null && w.seatsTotal != null ? `${w.seatsLeft} of ${w.seatsTotal} left` : "Small group — TBA"}
            />
          </dl>
          <div className="mt-6 grid grid-cols-1 gap-6 border-t border-line pt-6 sm:grid-cols-2">
            <div>
              <h4 className="mb-2 flex items-center gap-1.5 font-sans text-xs font-medium tracking-[0.14em] uppercase">
                <Sparkles className="size-3.5 text-cocoa" aria-hidden /> You'll learn
              </h4>
              <ul className="space-y-1.5 text-sm text-muted">
                {w.learn.map((l) => (
                  <li key={l} className="flex gap-2">
                    <Check className="mt-1 size-3.5 shrink-0 text-cocoa" aria-hidden /> {l}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="mb-2 flex items-center gap-1.5 font-sans text-xs font-medium tracking-[0.14em] uppercase">
                <Package className="size-3.5 text-cocoa" aria-hidden /> Materials included
              </h4>
              <ul className="space-y-1.5 text-sm text-muted">
                {w.materials.map((m) => (
                  <li key={m} className="flex gap-2">
                    <Check className="mt-1 size-3.5 shrink-0 text-cocoa" aria-hidden /> {m}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <Button className="mt-8 self-start" onClick={onRegister}>
            Register interest
          </Button>
        </div>
      </article>
    </Reveal>
  );
}

function Detail({ icon: Icon, label, value }: { icon: typeof CalendarDays; label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <Icon className="mt-0.5 size-4 shrink-0 text-cocoa" aria-hidden />
      <div>
        <dt className="text-xs text-muted">{label}</dt>
        <dd>{value}</dd>
      </div>
    </div>
  );
}

function RegistrationForm({ workshops, selected, onSelect }: { workshops: Workshop[]; selected: string; onSelect: (id: string) => void }) {
  const [reference, setReference] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<WorkshopRegistrationForm, unknown, Output>({
    resolver: zodResolver(workshopRegistrationSchema),
    defaultValues: { workshopId: "", experience: "", seats: 1 },
    mode: "onTouched",
  });

  useEffect(() => {
    if (selected) setValue("workshopId", selected, { shouldValidate: true });
  }, [selected, setValue]);

  const onSubmit = async (values: Output) => {
    try {
      const res = await workshopService.register(values);
      setReference(res.reference);
      reset();
      onSelect("");
    } catch {
      toast.error("Registration failed. Please try again.");
    }
  };

  if (reference) {
    return (
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-[2rem] border border-line bg-ivory p-8 text-center sm:p-12" role="status">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-sage-soft text-cocoa">
          <CheckCircle2 className="size-8" strokeWidth={1.4} aria-hidden />
        </div>
        <h3 className="mt-6 text-2xl">You're on the list!</h3>
        <p className="mt-3 text-muted">
          Demo reference <strong className="font-medium text-ink">{reference}</strong>. We'll be in touch when the workshop details are
          confirmed.
        </p>
        <DemoNotice className="mt-6 text-left">
          Demo mode: this registration was saved in your browser only. For now, please also DM{" "}
          <a href={site.instagram.url} target="_blank" rel="noreferrer" className="text-cocoa underline">
            {site.instagram.handle}
          </a>{" "}
          to confirm your interest.
        </DemoNotice>
        <Button className="mt-8" variant="secondary" onClick={() => setReference(null)}>
          Register someone else
        </Button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid grid-cols-1 gap-5 rounded-[2rem] border border-line bg-ivory p-6 sm:grid-cols-2 sm:p-10">
      <Field id="ws-workshop" label="Workshop" required error={errors.workshopId?.message} className="sm:col-span-2">
        <Select {...register("workshopId", { onChange: (e: React.ChangeEvent<HTMLSelectElement>) => onSelect(e.target.value) })}>
          <option value="">Choose a workshop</option>
          {workshops.map((w) => (
            <option key={w.id} value={w.id}>
              {w.title}
            </option>
          ))}
        </Select>
      </Field>
      <Field id="ws-name" label="Full name" required error={errors.name?.message}>
        <Input autoComplete="name" {...register("name")} />
      </Field>
      <Field id="ws-phone" label="Phone number" required error={errors.phone?.message}>
        <Input type="tel" inputMode="tel" autoComplete="tel" {...register("phone")} />
      </Field>
      <Field id="ws-email" label="Email" required error={errors.email?.message} className="sm:col-span-2">
        <Input type="email" autoComplete="email" {...register("email")} />
      </Field>
      <Field id="ws-exp" label="Crochet experience" required error={errors.experience?.message}>
        <Select {...register("experience")}>
          <option value="">Select level</option>
          <option>Complete beginner</option>
          <option>Know a few stitches</option>
          <option>Comfortable with basics</option>
        </Select>
      </Field>
      <Field id="ws-seats" label="Number of seats" required error={errors.seats?.message}>
        <Select {...register("seats")}>
          {[1, 2, 3, 4].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </Select>
      </Field>
      <Field id="ws-msg" label="Anything we should know? (optional)" error={errors.message?.message} className="sm:col-span-2">
        <Textarea rows={3} className="min-h-20" {...register("message")} />
      </Field>
      <div className="sm:col-span-2">
        <Button type="submit" size="lg" loading={isSubmitting} className="w-full sm:w-auto">
          {isSubmitting ? "Registering…" : "Register Interest"}
        </Button>
        <p className="mt-3 text-xs text-muted">No payment required. Dates, fees and availability are placeholders until announced.</p>
      </div>
    </form>
  );
}
