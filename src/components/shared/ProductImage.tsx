import { useState } from "react";
import { cn } from "@/utils/cn";

interface ProductImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string;
  alt: string;
  /** Wrapper classes (sizing / aspect ratio). */
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}

/**
 * Image with a graceful fallback: a soft yarn-ball placeholder is shown
 * while the photo is missing or fails to load — never a broken image.
 */
export function ProductImage({ src, alt, className, imgClassName, priority, ...rest }: ProductImageProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const showPlaceholder = !src || failed;

  return (
    <div className={cn("relative overflow-hidden bg-blush-soft", className)}>
      {showPlaceholder ? (
        <Placeholder label={alt} />
      ) : (
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : undefined}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={cn(
            "h-full w-full object-cover transition-opacity duration-500",
            loaded ? "opacity-100" : "opacity-0",
            imgClassName,
          )}
          {...rest}
        />
      )}
      {!showPlaceholder && !loaded && <div className="absolute inset-0 animate-shimmer bg-blush-soft" aria-hidden />}
    </div>
  );
}

function Placeholder({ label }: { label: string }) {
  return (
    <div
      role="img"
      aria-label={`${label} — photo coming soon`}
      className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-blush-soft to-lavender-soft p-4 text-center"
    >
      <svg viewBox="0 0 64 64" className="size-14 text-cocoa/50" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
        <circle cx="30" cy="30" r="18" />
        <path d="M14 24c10 5 22 5 32 0M12 32c11 5 25 5 36 0M16 40c9 4 19 4 28 0M22 14c-2 10-2 22 2 32M36 13c3 10 3 22-1 34" strokeLinecap="round" />
        <path d="M44 44c5 4 8 9 8 14" strokeLinecap="round" />
      </svg>
      <span className="font-accent text-base italic text-cocoa/80">Photo coming soon</span>
    </div>
  );
}
