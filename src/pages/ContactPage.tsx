import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Briefcase, CheckCircle2, Clock, Mail, MapPin } from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";
import { contactService } from "@/services/contactService";
import { contactSubjects } from "@/data/options";
import { faqGroups } from "@/data/content";
import { site, whatsappLink } from "@/data/site";
import { contactSchema, type ContactForm } from "@/utils/validation";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form-controls";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { DemoNotice, InstagramIcon, PageHeader, SectionHeading, Seo, WhatsAppIcon } from "@/components/shared/Primitives";

type Output = z.output<typeof contactSchema>;

export default function ContactPage() {
  const [reference, setReference] = useState<string | null>(null);
  const wa = whatsappLink("Hi Twists & Tassels! I have a question.");
  const { email } = site.contact;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactForm, unknown, Output>({
    resolver: zodResolver(contactSchema),
    defaultValues: { subject: "" },
    mode: "onTouched",
  });

  const onSubmit = async (values: Output) => {
    try {
      const res = await contactService.send({ ...values, phone: values.phone || undefined });
      setReference(res.reference);
      reset();
    } catch {
      toast.error("Your message couldn't be sent. Please try again.");
    }
  };

  const faqs = faqGroups.flatMap((g) => g.items).slice(0, 5);

  return (
    <>
      <Seo title="Contact Us" description="Get in touch with Twists & Tassels for orders, custom requests, workshops and business enquiries." />
      <PageHeader
        eyebrow="We'd love to hear from you"
        title="Contact Us"
        description="Questions about a product, a custom idea or a workshop? Send us a message."
        image="/images/products/cherry-blossom-hanging-1.jpg"
      />

      <section className="section">
        <div className="container-page grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:gap-16">
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl">Reach us directly</h2>
              <p className="mt-2 text-sm text-muted">{site.contact.responseTime}</p>
            </div>
            <ul className="space-y-4">
              <ContactRow icon={<InstagramIcon />} title="Instagram" detail={site.instagram.handle} href={site.instagram.url} />
              <ContactRow
                icon={<WhatsAppIcon />}
                title="WhatsApp"
                detail={wa ? "Chat with us" : "WhatsApp number coming soon — please DM us on Instagram"}
                href={wa || undefined}
              />
              <ContactRow
                icon={<Mail className="size-5" />}
                title="Email"
                detail={email || "Email address coming soon — please DM us on Instagram"}
                href={email ? `mailto:${email}` : undefined}
              />
              {site.contact.location && <ContactRow icon={<MapPin className="size-5" />} title="Based in" detail={site.contact.location} />}
              <ContactRow icon={<Clock className="size-5" />} title="Response time" detail="Usually within 24–48 hours" />
            </ul>

            <div className="rounded-3xl border border-line bg-lavender-soft p-6">
              <Briefcase className="size-6 text-cocoa" strokeWidth={1.4} aria-hidden />
              <h2 className="mt-4 text-xl">Business &amp; bulk enquiries</h2>
              <p className="mt-2 text-sm text-muted">
                Return gifts, wedding favours, corporate gifting, collaborations or stockist requests — choose{" "}
                <em>“Bulk / business enquiry”</em> in the form and share quantities and dates.
              </p>
            </div>
          </div>

          <div className="rounded-[2rem] border border-line bg-ivory p-6 sm:p-10">
            {reference ? (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="py-8 text-center" role="status">
                <div className="mx-auto grid size-16 place-items-center rounded-full bg-sage-soft text-cocoa">
                  <CheckCircle2 className="size-8" strokeWidth={1.4} aria-hidden />
                </div>
                <h2 className="mt-6 text-3xl">Message sent!</h2>
                <p className="mt-3 text-muted">
                  Thank you for reaching out. Demo reference <strong className="font-medium text-ink">{reference}</strong>.
                </p>
                <DemoNotice className="mt-6 text-left">
                  Demo mode: your message was saved in this browser only. Please DM us on Instagram for a reply.
                </DemoNotice>
                <Button className="mt-8" variant="secondary" onClick={() => setReference(null)}>
                  Send another message
                </Button>
              </motion.div>
            ) : (
              <>
                <h2 className="text-3xl">Send a message</h2>
                <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Field id="c-name" label="Name" required error={errors.name?.message}>
                    <Input autoComplete="name" {...register("name")} />
                  </Field>
                  <Field id="c-email" label="Email" required error={errors.email?.message}>
                    <Input type="email" autoComplete="email" {...register("email")} />
                  </Field>
                  <Field id="c-phone" label="Phone (optional)" error={errors.phone?.message}>
                    <Input type="tel" inputMode="tel" autoComplete="tel" {...register("phone")} />
                  </Field>
                  <Field id="c-subject" label="Subject" required error={errors.subject?.message}>
                    <Select {...register("subject")}>
                      <option value="">Choose a subject</option>
                      {contactSubjects.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </Select>
                  </Field>
                  <Field id="c-message" label="Message" required error={errors.message?.message} className="sm:col-span-2">
                    <Textarea rows={6} {...register("message")} />
                  </Field>
                  <div className="sm:col-span-2">
                    <Button type="submit" size="lg" loading={isSubmitting} className="w-full sm:w-auto">
                      {isSubmitting ? "Sending…" : "Send Message"}
                    </Button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="section bg-ivory" aria-labelledby="contact-faq">
        <div className="container-page max-w-3xl">
          <SectionHeading eyebrow="Quick answers" title={<span id="contact-faq">Frequently Asked Questions</span>} />
          <Accordion type="single" collapsible>
            {faqs.map((f) => (
              <AccordionItem key={f.question} value={f.question}>
                <AccordionTrigger>{f.question}</AccordionTrigger>
                <AccordionContent>{f.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          <p className="mt-8 text-center text-sm">
            <Link to="/faq" className="text-cocoa underline-offset-4 hover:underline">
              See all FAQs →
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}

function ContactRow({ icon, title, detail, href }: { icon: React.ReactNode; title: string; detail: string; href?: string }) {
  const content = (
    <>
      <span className="grid size-11 shrink-0 place-items-center rounded-full border border-line bg-ivory text-cocoa">{icon}</span>
      <span>
        <span className="block text-xs tracking-[0.14em] text-muted uppercase">{title}</span>
        <span className="block text-sm text-ink">{detail}</span>
      </span>
    </>
  );
  return (
    <li>
      {href ? (
        <a
          href={href}
          target={href.startsWith("http") ? "_blank" : undefined}
          rel="noreferrer"
          className="flex items-center gap-4 transition hover:text-cocoa"
        >
          {content}
        </a>
      ) : (
        <div className="flex items-center gap-4">{content}</div>
      )}
    </li>
  );
}
