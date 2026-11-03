import { Link } from "react-router-dom";
import { faqGroups } from "@/data/content";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { PageHeader, Seo } from "@/components/shared/Primitives";

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export default function FaqPage() {
  return (
    <>
      <Seo title="FAQ" description="Answers to common questions about Twists & Tassels products, custom orders, shipping and workshops." />
      <PageHeader title="Frequently Asked Questions" description="Everything you might want to know about our handmade pieces." />

      <div className="container-page grid grid-cols-1 gap-12 py-14 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
        <nav aria-label="FAQ sections" className="lg:sticky lg:top-[calc(var(--header-height)+1.5rem)] lg:self-start">
          <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
            {faqGroups.map((g) => (
              <li key={g.title}>
                <a
                  href={`#${slug(g.title)}`}
                  className="block rounded-full border border-line px-4 py-2 text-sm transition hover:border-cocoa hover:text-cocoa lg:rounded-none lg:border-0 lg:border-l lg:px-4"
                >
                  {g.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="max-w-3xl space-y-14">
          {faqGroups.map((g) => (
            <section key={g.title} id={slug(g.title)} className="scroll-mt-28" aria-labelledby={`${slug(g.title)}-h`}>
              <h2 id={`${slug(g.title)}-h`} className="mb-2 text-2xl">
                {g.title}
              </h2>
              <Accordion type="multiple">
                {g.items.map((f) => (
                  <AccordionItem key={f.question} value={f.question}>
                    <AccordionTrigger>{f.question}</AccordionTrigger>
                    <AccordionContent>{f.answer}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </section>
          ))}

          <div className="rounded-3xl border border-line bg-blush-soft p-8 text-center">
            <h2 className="text-2xl">Still have a question?</h2>
            <p className="mt-2 text-muted">We're happy to help with anything you need.</p>
            <Button asChild className="mt-6">
              <Link to="/contact">Contact us</Link>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
