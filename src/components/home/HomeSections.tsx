import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, Gift, HandHeart, Heart, MapPin, Palette, Package, Sparkles, Users } from "lucide-react";
import { categories } from "@/data/categories";
import { instagramGallery, testimonials } from "@/data/content";
import { site } from "@/data/site";
import { workshops } from "@/data/workshops";
import { productService } from "@/services/productService";
import { contactService } from "@/services/contactService";
import { useAsync } from "@/hooks/useAsync";
import { Button } from "@/components/ui/button";
import { ProductGrid, ProductGridSkeleton } from "@/components/product/ProductCard";
import { ProductImage } from "@/components/shared/ProductImage";
import { InstagramIcon, Ornament, Reveal, SectionHeading, Stars } from "@/components/shared/Primitives";
import { toast } from "sonner";
import { z } from "zod";

/* ----------------------------- Featured categories ----------------------------- */
const featuredSlugs = ["flowers", "bouquets", "idols", "handbags", "rakhis", "accessories", "gifts"] as const;

export function FeaturedCategories() {
  const list = featuredSlugs.map((s) => categories.find((c) => c.slug === s)!);
  return (
    <section className="section bg-ivory pt-6 sm:pt-8 lg:pt-10" aria-labelledby="cat-heading">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow="Shop by category"
            title={<span id="cat-heading">Find Your Little Treasure</span>}
            description="From single-stem roses to devotional idols — every piece crocheted by hand."
          />
        </Reveal>
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
          {list.map((c, i) => {
            const wide = i === list.length - 1;
            return (
            <Reveal key={c.slug} delay={i * 0.05} className={wide ? "col-span-2" : undefined}>
              <Link to={`/category/${c.slug}`} className="group relative block h-full overflow-hidden rounded-2xl sm:rounded-3xl">
                <ProductImage
                  src={c.image}
                  alt={c.displayName}
                  className={wide ? "aspect-[8/5] h-full" : "aspect-[4/5]"}
                  imgClassName="transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-ink/5 to-transparent" aria-hidden />
                <div className="absolute inset-x-0 bottom-0 p-4 text-ivory sm:p-5">
                  <p className="font-accent text-sm italic opacity-90 sm:text-base">{c.tagline}</p>
                  <h3 className={`font-serif text-ivory ${wide ? "text-2xl sm:text-3xl" : "text-lg sm:text-xl"}`}>
                    {c.displayName}
                  </h3>
                  <span className="mt-2 inline-flex items-center gap-1 text-xs tracking-wide opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100 max-md:hidden">
                    Shop now <ArrowRight className="size-3" aria-hidden />
                  </span>
                </div>
              </Link>
            </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------- Best sellers ----------------------------------- */
export function BestSellers() {
  const { data, loading, error, retry } = useAsync(() => productService.bestSellers(8), []);
  return (
    <section className="section" aria-labelledby="best-heading">
      <div className="container-page">
        <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:mb-14 sm:flex-row sm:items-end">
          <SectionHeading
            align="left"
            className="mb-0 sm:mb-0"
            eyebrow="Most loved"
            title={<span id="best-heading">Best Sellers</span>}
            description="The pieces our customers keep coming back for."
          />
          <Button asChild variant="link">
            <Link to="/shop?filter=bestseller">
              View all best sellers <ArrowRight />
            </Link>
          </Button>
        </div>
        {loading ? (
          <ProductGridSkeleton count={8} />
        ) : error ? (
          <div className="py-10 text-center text-muted">
            We couldn't load products right now.{" "}
            <button type="button" onClick={retry} className="text-cocoa underline">
              Try again
            </button>
          </div>
        ) : (
          <ProductGrid products={data ?? []} className="md:max-lg:[&>*:nth-child(n+7)]:hidden" />
        )}
      </div>
    </section>
  );
}

/* ----------------------------------- Brand story ----------------------------------- */
export function BrandStory() {
  return (
    <section className="section overflow-hidden rounded-[2.5rem] bg-blush-soft mx-3 sm:mx-4 sm:rounded-[4rem]" aria-labelledby="story-heading">
      <div className="container-page grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative mx-auto w-full max-w-md lg:max-w-none">
          <ProductImage src="/images/banners/brand-story.jpg" alt="Crochet flower wreath mirror made by hand" className="aspect-[4/5] w-[82%] rounded-t-full rounded-b-3xl" />
          <div className="absolute right-0 -bottom-8 w-[46%] animate-[float_6s_ease-in-out_infinite] overflow-hidden rounded-3xl border-[6px] border-blush-soft shadow-[0_20px_40px_-24px_rgba(69,53,47,0.5)]">
            <ProductImage src="/images/products/purple-yellow-flower-pot-2.jpg" alt="Handmade crochet blossom pot held in hand" className="aspect-square" />
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="eyebrow">Our story</p>
          <h2 id="story-heading" className="mt-2 text-3xl sm:text-[2.6rem]">
            Made by Hand, <span className="font-accent text-cocoa italic">Made with Heart.</span>
          </h2>
          <div className="mt-6 space-y-4 text-muted">
            <p>
              Twists &amp; Tassels is the home of <strong className="font-medium text-ink">Crochet By Hetvi</strong> — a
              small studio where yarn, a hook and a lot of patience turn into flowers, bouquets, idols and gifts.
            </p>
            <p>
              Nothing here is mass-produced. Every petal is shaped, every stitch is counted and every piece is checked
              before it is wrapped and sent to you. That slow, careful making is what turns a gift into a keepsake.
            </p>
          </div>
          <p className="mt-8 font-accent text-2xl text-cocoa italic">“{site.tagline}”</p>
          <Button asChild variant="secondary" className="mt-8">
            <Link to="/about">Read our story</Link>
          </Button>
        </Reveal>
      </div>
    </section>
  );
}

/* ----------------------------------- Why choose us ----------------------------------- */
const reasons = [
  { icon: HandHeart, title: "100% Handmade", text: "Every piece is crocheted by hand — no machines, no shortcuts." },
  { icon: Heart, title: "Made with Love", text: "Patient, careful work in every stitch, from first loop to final knot." },
  { icon: Palette, title: "Customizable Designs", text: "Choose colours, add names, or bring us a completely new idea." },
  { icon: Package, title: "Thoughtful Packaging", text: "Packed with care so your gift arrives ready to delight." },
  { icon: Gift, title: "Unique Gift Ideas", text: "Forever flowers and keepsakes they won't find anywhere else." },
];

export function WhyChooseUs() {
  return (
    <section className="section" aria-labelledby="why-heading">
      <div className="container-page">
        <Reveal>
          <SectionHeading eyebrow="Why Twists & Tassels" title={<span id="why-heading">Why Choose Us?</span>} />
        </Reveal>
        <ul className="grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-5">
          {reasons.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 0.06}>
              <li className="group text-center">
                <div className="mx-auto mb-5 grid size-16 place-items-center rounded-full border border-line bg-ivory text-cocoa transition duration-500 group-hover:-translate-y-1 group-hover:rotate-6 group-hover:bg-blush-soft">
                  <Icon className="size-6" strokeWidth={1.4} aria-hidden />
                </div>
                <h3 className="text-lg">{title}</h3>
                <p className="mx-auto mt-2 max-w-[16rem] text-sm text-muted">{text}</p>
              </li>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ----------------------------------- Custom order banner ----------------------------------- */
export function CustomOrderBanner() {
  return (
    <section className="section" aria-labelledby="custom-heading">
      <div className="container-page">
        <div className="grid grid-cols-1 overflow-hidden rounded-[2rem] bg-lavender-soft sm:rounded-[2.5rem] md:grid-cols-2">
          <ProductImage
            src="/images/banners/custom-order.jpg"
            alt="Custom crochet bouquet with maroon sunflowers, daisies and two chicks"
            className="aspect-[4/3] md:aspect-auto md:min-h-[28rem]"
          />
          <Reveal className="flex min-w-0 flex-col justify-center p-6 sm:p-12 lg:p-16">
            <p className="eyebrow">Custom creations</p>
            <h2 id="custom-heading" className="mt-2 text-3xl sm:text-[2.6rem]">
              Dream It. <span className="font-accent text-cocoa italic">We'll Crochet It.</span>
            </h2>
            <p className="mt-5 text-muted">
              A bouquet in their favourite colours, a name stitched on a pot, a tiny version of a beloved pet — share
              your idea and a reference photo, and we'll bring it to life stitch by stitch.
            </p>
            <ol className="mt-8 space-y-3 text-sm">
              {["Share your idea & budget", "We confirm the design and timeline", "Your piece is handmade and delivered"].map(
                (step, i) => (
                  <li key={step} className="flex items-center gap-3">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ivory font-serif text-cocoa">{i + 1}</span>
                    {step}
                  </li>
                ),
              )}
            </ol>
            <Button asChild size="lg" className="mt-10 self-start">
              <Link to="/custom-orders">
                Request a Custom Creation <Sparkles />
              </Link>
            </Button>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------- Workshop promo ----------------------------------- */
export function WorkshopPromo() {
  const upcoming = workshops.find((w) => w.status === "upcoming");
  const past = workshops.find((w) => w.status === "past");
  return (
    <section className="section rounded-[2.5rem] bg-sage-soft mx-3 sm:mx-4 sm:rounded-[4rem]" aria-labelledby="ws-heading">
      <div className="container-page grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-20">
        <Reveal>
          <p className="eyebrow">Learn with us</p>
          <h2 id="ws-heading" className="mt-2 text-3xl sm:text-[2.6rem]">
            Crochet Workshops
          </h2>
          <p className="mt-5 text-muted">
            Pick up a hook and learn the joy of crochet in a warm, beginner-friendly session. All materials are
            included — you'll go home with your own handmade creation.
          </p>
          {upcoming && (
            <div className="mt-8 rounded-2xl border-l-4 border-cocoa bg-ivory/70 p-5">
              <p className="text-[0.68rem] tracking-[0.18em] text-cocoa uppercase">Coming up next</p>
              <h3 className="mt-1 text-xl">{upcoming.title}</h3>
              <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted">
                <li className="flex items-center gap-1.5">
                  <CalendarDays className="size-4" aria-hidden /> {upcoming.date}
                </li>
                <li className="flex items-center gap-1.5">
                  <MapPin className="size-4" aria-hidden /> {upcoming.location}
                </li>
                <li className="flex items-center gap-1.5">
                  <Users className="size-4" aria-hidden /> {upcoming.level}
                </li>
              </ul>
            </div>
          )}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild>
              <Link to="/workshops#register">Register your interest</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link to="/workshops">View workshops</Link>
            </Button>
          </div>
        </Reveal>
        {past && (
          <Reveal delay={0.1} className="grid grid-cols-2 gap-4">
            <ProductImage src={past.poster} alt={`${past.title} poster`} className="aspect-[4/5] rounded-3xl shadow-[0_24px_40px_-28px_rgba(69,53,47,0.6)]" />
            <ProductImage src={past.gallery?.[0]} alt={`${past.title} details poster`} className="mt-10 aspect-[4/5] rounded-3xl shadow-[0_24px_40px_-28px_rgba(69,53,47,0.6)]" />
          </Reveal>
        )}
      </div>
    </section>
  );
}

/* ----------------------------------- Testimonials ----------------------------------- */
export function Testimonials() {
  return (
    <section className="section" aria-labelledby="love-heading">
      <div className="container-page">
        <Reveal>
          <SectionHeading eyebrow="Kind words" title={<span id="love-heading">Wrapped in Love</span>} className="mb-4 sm:mb-4" />
          <p className="mb-12 text-center text-xs tracking-wide text-muted">
            Demo testimonials — sample content to be replaced with real customer reviews.
          </p>
        </Reveal>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {testimonials.map((t, i) => (
            <Reveal key={t.id} delay={i * 0.06}>
              <figure className="flex h-full flex-col rounded-3xl border border-line bg-ivory p-7 transition duration-500 mouse:hover:-translate-y-1 mouse:hover:shadow-[0_24px_40px_-28px_rgba(69,53,47,0.45)]">
                <Stars rating={t.rating} />
                <blockquote className="mt-5 flex-1 font-accent text-[1.2rem] leading-snug text-ink italic">“{t.quote}”</blockquote>
                <figcaption className="mt-6 border-t border-line pt-4 text-sm">
                  <span className="block font-medium">{t.name}</span>
                  <span className="text-xs text-muted">
                    {t.location} · {t.product}
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------- Instagram gallery ----------------------------------- */
export function InstagramGallery() {
  return (
    <section className="section pb-0" aria-labelledby="ig-heading">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow="Follow along"
            title={<span id="ig-heading" className="[overflow-wrap:anywhere]">{site.instagram.handle}</span>}
            description="New pieces, behind-the-scenes and workshop news — straight from the crochet table."
          />
        </Reveal>
      </div>
      <div className="grid grid-cols-4 lg:grid-cols-8">
        {instagramGallery.map((src, i) => (
          <a
            key={src}
            href={site.instagram.url}
            target="_blank"
            rel="noreferrer"
            className={`group relative block ${i >= 4 ? "max-lg:hidden" : ""}`}
            aria-label={`View on Instagram (opens in a new tab), photo ${i + 1}`}
          >
            <ProductImage src={src} alt="" className="aspect-square" imgClassName="transition-transform duration-700 group-hover:scale-105" />
            <span className="absolute inset-0 grid place-items-center bg-ink/0 text-ivory opacity-0 transition group-hover:bg-ink/30 group-hover:opacity-100">
              <InstagramIcon className="size-6" />
            </span>
          </a>
        ))}
      </div>
      <div className="flex justify-center py-10">
        <Button asChild variant="secondary">
          <a href={site.instagram.url} target="_blank" rel="noreferrer">
            <InstagramIcon /> Follow on Instagram
          </a>
        </Button>
      </div>
    </section>
  );
}

/* ----------------------------------- Newsletter ----------------------------------- */
const emailSchema = z.string().trim().email("Please enter a valid email address");

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message);
      return;
    }
    setError(undefined);
    setLoading(true);
    try {
      await contactService.subscribe(parsed.data);
      setDone(true);
      toast.success("You're on the list!", { description: "Demo mode: your email was saved only in this browser." });
    } catch {
      toast.error("Couldn't subscribe right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-t-[2.5rem] bg-blush-soft py-16 sm:rounded-t-[4rem] sm:py-20" aria-labelledby="nl-heading">
      <div className="container-page mx-auto max-w-2xl text-center">
        <Ornament className="mb-6" />
        <h2 id="nl-heading" className="text-3xl sm:text-4xl">
          Join the Yarn Letter
        </h2>
        <p className="mt-3 text-muted">New collections, festive drops and workshop dates — a gentle note, never spam.</p>
        {done ? (
          <p className="mt-8 font-accent text-xl text-cocoa italic" role="status">
            Thank you for subscribing — talk soon!
          </p>
        ) : (
          <form onSubmit={submit} noValidate className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row">
            <div className="flex-1 text-left">
              <label htmlFor="nl-email" className="sr-only">
                Email address
              </label>
              <input
                id="nl-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                aria-invalid={!!error || undefined}
                aria-describedby={error ? "nl-error" : undefined}
                className="h-12 w-full rounded-full border border-line bg-ivory px-5 text-sm outline-none focus:border-cocoa aria-[invalid=true]:border-danger"
              />
              {error && (
                <p id="nl-error" role="alert" className="mt-1.5 text-xs text-danger">
                  {error}
                </p>
              )}
            </div>
            <Button type="submit" size="lg" loading={loading}>
              Subscribe
            </Button>
          </form>
        )}
      </div>
    </section>
  );
}
