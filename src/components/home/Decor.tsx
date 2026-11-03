import { Sparkle } from "lucide-react";
import { cn } from "@/utils/cn";

/** Slowly rotating circular text badge with a static flower in the centre. */
export function SpinningBadge({ className, text = "handmade with love • crochet by hetvi • " }: { className?: string; text?: string }) {
  return (
    <div className={cn("relative grid place-items-center rounded-full bg-ivory/95 shadow-[0_16px_32px_-18px_rgba(69,53,47,0.5)] backdrop-blur", className)} aria-hidden>
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full animate-[spin-slow_22s_linear_infinite]">
        <defs>
          <path id="badge-circle" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
        </defs>
        <text className="fill-cocoa font-sans text-[9.5px] tracking-[0.18em] uppercase">
          <textPath href="#badge-circle">{text}</textPath>
        </text>
      </svg>
      <svg viewBox="0 0 24 24" className="size-[30%] text-blush" fill="currentColor">
        <path d="M12 2.5c1.6 0 2.8 1.6 2.6 3.4 1.6-.9 3.6-.4 4.4 1 .8 1.4.1 3.3-1.5 4.1 1.6.8 2.3 2.7 1.5 4.1-.8 1.4-2.8 1.9-4.4 1 .2 1.8-1 3.4-2.6 3.4s-2.8-1.6-2.6-3.4c-1.6.9-3.6.4-4.4-1-.8-1.4-.1-3.3 1.5-4.1C4.9 10.2 4.2 8.3 5 6.9c.8-1.4 2.8-1.9 4.4-1-.2-1.8 1-3.4 2.6-3.4Z" />
        <circle cx="12" cy="11" r="2.4" className="text-cocoa" fill="currentColor" />
      </svg>
    </div>
  );
}

const items = [
  "Handmade with love",
  "Custom orders welcome",
  "Forever flowers",
  "Crochet workshops",
  "Thoughtful gifting",
  "Made in small batches",
];

/** Gently scrolling band of brand messages. Pauses on hover; static for reduced-motion users. */
export function MarqueeBand({ className }: { className?: string }) {
  const row = (hidden?: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((t) => (
        <li key={t} className="flex items-center gap-6 px-3 font-accent text-xl text-cocoa italic sm:text-2xl">
          {t}
          <Sparkle className="size-3.5 text-blush" fill="currentColor" aria-hidden />
        </li>
      ))}
    </ul>
  );
  return (
    <div className={cn("group overflow-hidden py-6 sm:py-8", className)} role="region" aria-label="What we offer">
      <div className="flex w-max animate-[marquee_38s_linear_infinite] group-hover:[animation-play-state:paused]">
        {row()}
        {row(true)}
      </div>
    </div>
  );
}
