import { Link } from "react-router-dom";
import { policies, type Policy } from "@/data/policies";
import { DemoNotice, PageHeader, Seo } from "@/components/shared/Primitives";

const others: { slug: Policy["slug"]; label: string }[] = [
  { slug: "shipping-policy", label: "Shipping Policy" },
  { slug: "return-policy", label: "Return Policy" },
  { slug: "privacy-policy", label: "Privacy Policy" },
  { slug: "terms", label: "Terms & Conditions" },
];

/** Renders any policy from /src/data/policies.ts. Text in [brackets] is a placeholder. */
export default function PolicyPage({ slug }: { slug: Policy["slug"] }) {
  const policy = policies[slug];
  return (
    <>
      <Seo title={policy.title} description={policy.description} />
      <PageHeader title={policy.title} description={policy.description} />
      <div className="container-page grid grid-cols-1 gap-12 py-14 lg:grid-cols-[minmax(0,1fr)_240px]">
        <article className="prose-tt max-w-3xl">
          <DemoNotice className="mb-8">
            <strong className="font-medium">Editable placeholder policy.</strong> Text in [square brackets] needs a business
            decision. Please review before launch — this is not legal advice.
          </DemoNotice>
          <p className="text-xs">Last updated: {policy.lastUpdated}</p>
          {policy.sections.map((s) => (
            <section key={s.heading}>
              <h2>{s.heading}</h2>
              {s.paragraphs?.map((p) => <p key={p}>{p}</p>)}
              {s.bullets && (
                <ul>
                  {s.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </article>
        <aside aria-label="Other policies" className="lg:sticky lg:top-[calc(var(--header-height)+1.5rem)] lg:self-start">
          <p className="mb-3 text-[0.72rem] font-medium tracking-[0.18em] uppercase">Policies</p>
          <ul className="space-y-2 text-sm">
            {others.map((o) => (
              <li key={o.slug}>
                <Link
                  to={`/${o.slug}`}
                  aria-current={o.slug === slug ? "page" : undefined}
                  className={o.slug === slug ? "font-medium text-cocoa" : "text-muted hover:text-cocoa"}
                >
                  {o.label}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/faq" className="text-muted hover:text-cocoa">
                FAQ
              </Link>
            </li>
          </ul>
        </aside>
      </div>
    </>
  );
}
