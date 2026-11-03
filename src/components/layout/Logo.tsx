import { Link } from "react-router-dom";
import { cn } from "@/utils/cn";

/* Text wordmark. To use an image logo, drop it in /public/images/logo/
   and replace the contents of this component with an <img>. */
export function Logo({ className, onClick }: { className?: string; onClick?: () => void }) {
  return (
    <Link to="/" onClick={onClick} className={cn("group inline-flex flex-col leading-none", className)} aria-label="Twists & Tassels — home">
      <span className="font-serif text-[1.15rem] tracking-tight whitespace-nowrap text-ink min-[400px]:text-[1.45rem] sm:text-[1.6rem]">
        Twists <span className="font-accent text-[1.15em] italic text-cocoa">&amp;</span> Tassels
      </span>
      <span className="mt-1 text-[0.55rem] tracking-[0.26em] whitespace-nowrap text-muted uppercase min-[400px]:text-[0.6rem] min-[400px]:tracking-[0.32em]">Crochet by Hetvi</span>
    </Link>
  );
}
