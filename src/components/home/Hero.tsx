import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Gift, HandHeart, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductImage } from "@/components/shared/ProductImage";
import { SpinningBadge } from "./Decor";

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  return (
    <section className="relative z-10 overflow-hidden rounded-b-[2.5rem] bg-cream shadow-[0_18px_40px_-34px_rgba(69,53,47,0.45)] sm:rounded-b-[4rem]">
      {/* soft decorative shapes */}
      <div className="pointer-events-none absolute -top-24 -right-24 size-[28rem] rounded-full bg-blush/40 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute bottom-0 -left-32 size-80 rounded-full bg-lavender/40 blur-3xl" aria-hidden />

      <div className="container-page relative grid grid-cols-1 items-center gap-12 pt-10 pb-16 sm:pt-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-16 lg:pt-16 lg:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease }}
          className="order-2 lg:order-1"
        >
          <p className="eyebrow">Handmade crochet by Hetvi</p>
          <h1 className="mt-3 text-[2.6rem] leading-[1.08] sm:text-6xl lg:text-[4.1rem]">
            Little Threads,
            <br />
            <span className="font-accent font-medium text-cocoa italic">Endless Love.</span>
          </h1>
          <p className="mt-6 max-w-md text-[1.02rem] text-muted">
            Handcrafted crochet treasures, made with love and care — flowers that never fade, gifts that feel personal.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link to="/shop">
                Explore Collection <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link to="/custom-orders">Create Something Custom</Link>
            </Button>
          </div>

          <ul className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6 text-xs text-muted sm:text-sm">
            {[
              { icon: HandHeart, text: "100% handmade" },
              { icon: Palette, text: "Your colours" },
              { icon: Gift, text: "Gift-ready" },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <Icon className="size-5 text-cocoa" aria-hidden strokeWidth={1.5} />
                {text}
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease, delay: 0.1 }}
          className="relative order-1 mx-auto w-full max-w-md lg:order-2 lg:max-w-none"
        >
          <div className="relative ml-auto w-[86%]">
            <ProductImage
              src="/images/banners/hero-main.jpg"
              alt="Handmade crochet bouquet with pink lilies, roses and tulips"
              priority
              className="aspect-[4/5] rounded-t-full"
            />
            <div className="absolute inset-0 rounded-t-full ring-1 ring-ink/5 ring-inset" aria-hidden />
          </div>
          <SpinningBadge className="absolute top-[4%] right-0 size-24 sm:size-28 lg:-right-4 lg:size-32" />
          <div className="absolute bottom-[8%] left-0 w-[38%] animate-[float_6s_ease-in-out_infinite] overflow-hidden rounded-2xl border-[6px] border-cream shadow-[0_20px_40px_-20px_rgba(69,53,47,0.45)]">
            <ProductImage src="/images/banners/hero-detail.jpg" alt="White crochet orchid detail" priority className="aspect-[3/4]" />
          </div>
          <Link
            to="/product/pink-lily-grand-bouquet"
            className="absolute top-[12%] left-[4%] hidden animate-[float_7s_ease-in-out_1s_infinite] rounded-2xl bg-ivory/95 px-4 py-3 shadow-sm backdrop-blur transition hover:bg-ivory sm:block"
          >
            <span className="block text-[0.62rem] tracking-[0.2em] text-muted uppercase">Signature piece</span>
            <span className="font-serif text-sm">Pink Lily Grand Bouquet</span>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
