import { Minus, Plus } from "lucide-react";
import type { Availability, Product, ProductColor } from "@/types";
import { cn } from "@/utils/cn";
import { formatPrice } from "@/utils/format";

export function PriceTag({ product, className }: { product: Pick<Product, "price" | "compareAtPrice">; className?: string }) {
  const onSale = product.compareAtPrice && product.compareAtPrice > product.price;
  return (
    <p className={cn("flex items-baseline gap-2", className)}>
      <span className="font-medium text-ink">{formatPrice(product.price)}</span>
      {onSale && (
        <>
          <span className="sr-only">, reduced from</span>
          <s className="text-[0.85em] text-muted">{formatPrice(product.compareAtPrice!)}</s>
        </>
      )}
    </p>
  );
}

const availabilityCopy: Record<Availability, { label: string; dot: string }> = {
  in_stock: { label: "Ready to ship", dot: "bg-sage" },
  made_to_order: { label: "Made to order", dot: "bg-lavender" },
  out_of_stock: { label: "Currently unavailable", dot: "bg-muted" },
};

export function AvailabilityLabel({ availability, className }: { availability: Availability; className?: string }) {
  const a = availabilityCopy[availability];
  return (
    <span className={cn("inline-flex items-center gap-2 text-xs text-muted", className)}>
      <span className={cn("size-2 rounded-full", a.dot)} aria-hidden />
      {a.label}
    </span>
  );
}

export function ColorSwatches({
  colors,
  value,
  onChange,
  size = "md",
  name,
}: {
  colors: ProductColor[];
  value?: string;
  onChange?: (name: string) => void;
  size?: "sm" | "md";
  name: string;
}) {
  if (!onChange) {
    return (
      <div className="flex items-center gap-1.5" aria-label={`Available in ${colors.map((c) => c.name).join(", ")}`}>
        {colors.slice(0, 5).map((c) => (
          <span
            key={c.name}
            title={c.name}
            className="size-3 rounded-full border border-ink/10"
            style={{ backgroundColor: c.hex }}
          />
        ))}
        {colors.length > 5 && <span className="text-xs text-muted">+{colors.length - 5}</span>}
      </div>
    );
  }
  return (
    <div role="radiogroup" aria-label={`${name} colour`} className="flex flex-wrap gap-2.5">
      {colors.map((c) => {
        const active = value === c.name;
        return (
          <button
            key={c.name}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={c.name}
            title={c.name}
            onClick={() => onChange(c.name)}
            className={cn(
              "rounded-full p-0.5 ring-1 transition",
              active ? "ring-cocoa ring-2" : "ring-line hover:ring-cocoa/50",
            )}
          >
            <span
              className={cn("block rounded-full border border-ink/10", size === "md" ? "size-8 lg:size-7" : "size-6 lg:size-5")}
              style={{ backgroundColor: c.hex }}
            />
          </button>
        );
      })}
    </div>
  );
}

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 10,
  label = "Quantity",
  size = "md",
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  label?: string;
  size?: "sm" | "md";
}) {
  const btn = cn(
    "grid place-items-center rounded-full text-ink transition hover:bg-blush-soft disabled:opacity-35 disabled:hover:bg-transparent",
    size === "md" ? "size-11" : "size-9",
  );
  return (
    <div className="inline-flex items-center rounded-full border border-line bg-ivory" role="group" aria-label={label}>
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Decrease quantity">
        <Minus className="size-3.5" />
      </button>
      <span className={cn("min-w-8 text-center text-sm tabular-nums", size === "md" && "min-w-10")} aria-live="polite">
        {value}
      </span>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity">
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}

export function ProductBadges({ product, className }: { product: Product; className?: string }) {
  const onSale = product.compareAtPrice && product.compareAtPrice > product.price;
  const badges = [
    onSale && { label: "Sale", cls: "bg-cocoa text-ivory" },
    product.isNew && { label: "New", cls: "bg-ivory text-ink" },
    product.bestSeller && !product.isNew && !onSale && { label: "Bestseller", cls: "bg-ivory/95 text-ink" },
  ].filter(Boolean) as { label: string; cls: string }[];
  if (!badges.length) return null;
  return (
    <div className={cn("flex flex-col items-start gap-1.5", className)}>
      {badges.map((b) => (
        <span key={b.label} className={cn("rounded-full px-2.5 py-1 text-[0.68rem] font-medium tracking-[0.12em] uppercase shadow-sm", b.cls)}>
          {b.label}
        </span>
      ))}
    </div>
  );
}
