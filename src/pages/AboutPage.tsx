import { Link } from "react-router-dom";
import { Heart, Leaf, Palette, Sparkles } from "lucide-react";
import { site } from "@/data/site";
import { Button } from "@/components/ui/button";
import { ProductImage } from "@/components/shared/ProductImage";
import { InstagramIcon, Ornament, PageHeader, Reveal, SectionHeading, Seo } from "@/components/shared/Primitives";

/* Copy on this page is intentionally general — it describes the brand
   without inventing personal history. Add Hetvi's own story here. */

const process = [
  { title: "The idea", text: "Every piece starts with a spark — a flower, a festival, or a customer's special request.", image: "/images/products/sunflower-pot-4.jpg" },
  { title: "Choosing yarn", text: "Colours and textures are picked carefully so the final piece feels soft and looks just right.", image: "/images/products/purple-yellow-flower-pot-6.jpg" },
  { title: "Stitch by stitch", text: "Petals, leaves and tiny details are crocheted by hand and shaped one by one.", image: "/images/products/white-orchid-plant-3.jpg" },
  { title: "Finishing touches", text: "Each piece is assembled, checked, wrapped with care and sent off to its new home.", image: "/images/products/red-rose-bouquet-2.jpg" },
];

const values = [
  { icon: Heart, title: "Love in every loop", text: "We make things we'd be proud to give to our own family." },
  { icon: Sparkles, title: "One of a kind", text: "Handmade means every piece is a little different, and that's the charm." },
  { icon: Palette, title: "Made your way", text: "Colours, names and ideas — we love making it personal." },
  { icon: Leaf, title: "Made to last", text: "Flowers that never wilt and keepsakes meant to be treasured for years." },
];

export default function AboutPage() {
  return (
    <>
      <Seo
        title="About Us"
        description="Meet Twists & Tassels — Crochet By Hetvi. The story, philosophy and process behind our handmade crochet creations."
      />
      <PageHeader eyebrow="Our story" title="About Twists & Tassels" description={site.tagline} image="/images/products/white-orchid-plant-5.jpg" />

      {/* About Hetvi */}
      <section className="section" aria-labelledby="hetvi-heading">
        <div className="container-page grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal className="relative mx-auto w-full max-w-md">
            <ProductImage src="/images/products/flower-wreath-mirror-3.jpg" alt="Crochet flower wreath mirror" className="aspect-[4/5] rounded-t-full rounded-b-3xl" />
            <p className="absolute -bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-ivory px-6 py-3 font-accent text-xl whitespace-nowrap text-cocoa italic shadow-sm">
              Crochet by Hetvi
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="eyebrow">The maker</p>
            <h2 id="hetvi-heading" className="mt-2 text-3xl sm:text-4xl">
              Hello, I'm Hetvi
            </h2>
            <div className="mt-6 space-y-4 text-muted">
              <p>
                I'm the hands behind Twists &amp; Tassels. With a crochet hook and a basket of yarn, I make flowers, bouquets,
                idols, bags and little gifts — each one stitched slowly, by hand.
              </p>
              <p>
                For me, crochet is patience turned into something you can hold. A rose takes time, a bouquet takes even more, and
                every piece carries that care to the person who receives it.
              </p>
              <p className="text-xs italic">[Editable: add your own story here — how you started, what inspires you, and what you love making most.]</p>
            </div>
            <Button asChild variant="secondary" className="mt-8">
              <a href={site.instagram.url} target="_blank" rel="noreferrer">
                <InstagramIcon /> Say hi on Instagram
              </a>
            </Button>
          </Reveal>
        </div>
      </section>

      {/* Story */}
      <section className="section rounded-[2.5rem] bg-blush-soft mx-3 sm:mx-4 sm:rounded-[4rem]" aria-labelledby="name-heading">
        <div className="container-page max-w-3xl text-center">
          <Ornament className="mb-8" />
          <h2 id="name-heading" className="text-3xl sm:text-4xl">
            The Story Behind the Name
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted">
            <span className="font-accent text-2xl text-cocoa italic">Twists</span> of yarn and{" "}
            <span className="font-accent text-2xl text-cocoa italic">Tassels</span> of love. The name brings together the two
            things at the heart of every creation: the craft itself, and the feeling it carries. Twists &amp; Tassels began as a
            way to share handmade crochet with people who value gifts that are thoughtful, personal and made to last.
          </p>
        </div>
      </section>

      {/* Philosophy */}
      <section className="section" aria-labelledby="philosophy-heading">
        <div className="container-page grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-20">
          <Reveal>
            <p className="eyebrow">Handmade philosophy</p>
            <h2 id="philosophy-heading" className="mt-2 text-3xl sm:text-4xl">
              Slow, careful, personal
            </h2>
            <div className="mt-6 space-y-4 text-muted">
              <p>
                In a world of fast and identical, handmade is a quiet choice. There are no machines here — only hands, hooks and
                time. Small irregularities aren't flaws; they're the fingerprint of something made by a person, for a person.
              </p>
              <p>
                That's why we keep things small and personal: choosing colours with you, stitching names, and taking the time
                each piece deserves.
              </p>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="grid grid-cols-2 gap-4">
            <ProductImage src="/images/products/tulip-bouquet-3.jpg" alt="Crochet tulip bouquet" className="aspect-[3/4] rounded-t-full rounded-b-3xl" />
            <ProductImage src="/images/products/pink-ganesha-1.jpg" alt="Crochet Ganesha idol" className="mt-12 aspect-[3/4] rounded-3xl" />
          </Reveal>
        </div>
      </section>

      {/* Process */}
      <section className="section bg-ivory" aria-labelledby="process-heading">
        <div className="container-page">
          <SectionHeading eyebrow="Creative process" title={<span id="process-heading">How Each Piece Comes to Life</span>} />
          <ol className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {process.map((p, i) => (
              <Reveal key={p.title} delay={i * 0.06}>
                <li>
                  <ProductImage src={p.image} alt={p.title} className="aspect-[4/5] rounded-3xl" />
                  <p className="mt-5 font-accent text-lg text-cocoa italic">Step {i + 1}</p>
                  <h3 className="text-xl">{p.title}</h3>
                  <p className="mt-2 text-sm text-muted">{p.text}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Values */}
      <section className="section" aria-labelledby="values-heading">
        <div className="container-page">
          <SectionHeading eyebrow="What we stand for" title={<span id="values-heading">Our Values</span>} />
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map(({ icon: Icon, title, text }) => (
              <li key={title} className="rounded-3xl border border-line bg-ivory p-7 transition duration-500 mouse:hover:-translate-y-1">
                <Icon className="size-6 text-cocoa" strokeWidth={1.4} aria-hidden />
                <h3 className="mt-5 text-lg">{title}</h3>
                <p className="mt-2 text-sm text-muted">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="rounded-t-[2.5rem] bg-lavender-soft py-16 text-center sm:rounded-t-[4rem]">
        <div className="container-page">
          <h2 className="text-3xl">Ready to find something special?</h2>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link to="/shop">Shop the collection</Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link to="/custom-orders">Request a custom piece</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
