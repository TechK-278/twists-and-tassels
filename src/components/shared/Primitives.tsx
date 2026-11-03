import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronRight, Info, Star } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/utils/cn";
import { site } from "@/data/site";

/* ---------- SEO: React 19 hoists <title>/<meta> into <head> ---------- */
export function Seo({ title, description }: { title: string; description?: string }) {
  const full = title.includes(site.brandName) ? title : `${title} | ${site.brandName}`;
  return (
    <>
      <title>{full}</title>
      {description && <meta name="description" content={description} />}
      <meta property="og:title" content={full} />
      {description && <meta property="og:description" content={description} />}
    </>
  );
}

/* ---------- Section heading ---------- */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  className,
  as: Tag = "h2",
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "center" | "left";
  className?: string;
  as?: "h1" | "h2";
}) {
  return (
    <div className={cn("mb-10 sm:mb-14", align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-xl", className)}>
      {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
      <Tag className="text-3xl sm:text-4xl">{title}</Tag>
      {description && <p className="mt-4 text-muted">{description}</p>}
    </div>
  );
}

/* ---------- Ornamental divider ---------- */
export function Ornament({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-3 text-cocoa/60", className)} aria-hidden>
      <span className="h-px w-12 bg-current" />
      <svg viewBox="0 0 24 24" className="size-4" fill="currentColor">
        <path d="M12 2c.9 3.6 2.4 5.1 6 6-3.6.9-5.1 2.4-6 6-.9-3.6-2.4-5.1-6-6 3.6-.9 5.1-2.4 6-6Z" />
        <circle cx="12" cy="19" r="1.6" />
      </svg>
      <span className="h-px w-12 bg-current" />
    </div>
  );
}

/* ---------- Page header with breadcrumbs ---------- */
export interface Crumb {
  label: string;
  to?: string;
}

export function PageHeader({
  title,
  eyebrow,
  description,
  crumbs = [],
  image,
}: {
  title: string;
  eyebrow?: string;
  description?: string;
  crumbs?: Crumb[];
  image?: string;
}) {
  return (
    <header className="relative overflow-hidden rounded-b-[2rem] bg-ivory shadow-[0_1px_0_var(--color-line)] sm:rounded-b-[3rem]">
      {image && (
        <img
          src={image}
          alt=""
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[38%] object-cover opacity-90 md:block [mask-image:linear-gradient(to_right,transparent,black_45%)]"
        />
      )}
      <div className="container-page relative py-12 sm:py-16">
        <Breadcrumbs crumbs={[{ label: "Home", to: "/" }, ...crumbs, { label: title }]} />
        {eyebrow && <p className="eyebrow mt-6">{eyebrow}</p>}
        <h1 className={cn("max-w-2xl text-4xl sm:text-5xl", eyebrow ? "mt-1" : "mt-6")}>{title}</h1>
        {description && <p className="mt-4 max-w-xl text-muted">{description}</p>}
      </div>
    </header>
  );
}

export function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1 text-xs text-muted">
        {crumbs.map((c, i) => (
          <li key={`${c.label}-${i}`} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="size-3" aria-hidden />}
            {c.to ? (
              <Link to={c.to} className="-my-2 inline-block py-2 transition-colors hover:text-cocoa">
                {c.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-ink">
                {c.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* ---------- Empty / error states ---------- */
export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto flex max-w-md flex-col items-center py-16 text-center", className)}>
      <div className="mb-6 grid size-20 animate-[float_5s_ease-in-out_infinite] place-items-center rounded-full bg-blush-soft text-cocoa [&_svg]:size-8">{icon}</div>
      <h2 className="text-2xl">{title}</h2>
      {description && <p className="mt-3 text-muted">{description}</p>}
      {action && <div className="mt-8">{action}</div>}
    </div>
  );
}

/* ---------- Demo notice ---------- */
export function DemoNotice({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      role="note"
      className={cn("flex gap-3 rounded-2xl border border-lavender bg-lavender-soft px-4 py-3 text-sm text-ink", className)}
    >
      <Info className="mt-0.5 size-4 shrink-0 text-cocoa" aria-hidden />
      <div>{children}</div>
    </div>
  );
}

/* ---------- Reveal on scroll (subtle) ---------- */
export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </motion.div>
  );
}

/* ---------- Stars ---------- */
export function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <div className={cn("flex gap-0.5 text-cocoa", className)} role="img" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} className={cn("size-3.5", i < rating ? "fill-current" : "opacity-30")} aria-hidden />
      ))}
    </div>
  );
}

/* ---------- Instagram glyph (brand icons are not part of Lucide) ---------- */
export function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-5", className)} fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-5", className)} fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
      <path d="M4 20l1.3-3.9A8 8 0 1 1 8 19l-4 1Z" strokeLinejoin="round" />
      <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.4-1.8-.9-.8.8c-1-.4-2-1.4-2.4-2.4l.8-.8-.9-1.8L9 9.5Z" strokeLinejoin="round" />
    </svg>
  );
}
