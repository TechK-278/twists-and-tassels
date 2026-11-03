import type { ReactNode } from "react";
import { site } from "@/data/site";
import { formatPrice } from "@/utils/format";

export function OrderTotals({ subtotal, shipping, total }: { subtotal: number; shipping: number; total: number }) {
  const remaining = site.shipping.freeShippingThreshold - subtotal;
  return (
    <div className="space-y-3 text-sm">
      <Row label="Subtotal" value={formatPrice(subtotal)} />
      <Row label="Shipping" value={shipping === 0 ? "Free" : formatPrice(shipping)} />
      {remaining > 0 && subtotal > 0 && (
        <p className="rounded-lg bg-sage-soft px-3 py-2 text-xs text-ink">
          Add {formatPrice(remaining)} more for free shipping.
        </p>
      )}
      <div className="border-t border-line pt-3">
        <Row label={<span className="font-medium text-ink">Total</span>} value={<span className="font-serif text-xl text-ink">{formatPrice(total)}</span>} />
      </div>
      <p className="text-xs text-muted">Shipping rates shown are placeholders until final rates are confirmed.</p>
    </div>
  );
}

function Row({ label, value }: { label: ReactNode; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between text-muted">
      <span>{label}</span>
      <span className="text-ink">{value}</span>
    </div>
  );
}
