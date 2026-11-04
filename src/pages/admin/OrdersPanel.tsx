import { useMemo, useState } from "react";
import { ArrowLeft, Mail, Phone, Search } from "lucide-react";
import { toast } from "sonner";
import { adminService, type AdminOrder, type OrderStatus, type PaymentStatus } from "@/services/adminService";
import { Button } from "@/components/ui/button";
import { Select, Textarea } from "@/components/ui/form-controls";
import { ProductImage } from "@/components/shared/ProductImage";
import { WhatsAppIcon } from "@/components/shared/Primitives";
import { formatPrice } from "@/utils/format";
import { cn } from "@/utils/cn";
import { EmptyPanel, PanelHeader, StatusPill, fmtDateTime, statusLabel, useAdmin } from "./shared";

const statuses: OrderStatus[] = ["new", "confirmed", "in_progress", "shipped", "delivered", "cancelled"];
const payments: PaymentStatus[] = ["unpaid", "verifying", "paid", "refunded"];

export default function OrdersPanel() {
  const { data, reload } = useAdmin();
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [q, setQ] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const orders = useMemo(() => {
    const term = q.trim().toLowerCase();
    return data.orders.filter(
      (o) =>
        (filter === "all" || o.status === filter) &&
        (!term || [o.reference, o.fullName, o.phone, o.email, o.city].some((v) => v.toLowerCase().includes(term))),
    );
  }, [data.orders, filter, q]);
  const selected = data.orders.find((o) => o.id === selectedId) ?? null;
  const count = (s: OrderStatus) => data.orders.filter((o) => o.status === s).length;

  return (
    <>
      <PanelHeader title="Orders" description="Confirm new orders, track payment and mark them as shipped." />

      <div className={cn("grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]", selected && "max-xl:block")}>
        <section className={cn(selected && "max-xl:hidden")} aria-label="Order list">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" aria-hidden />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search name, phone, order number…"
                aria-label="Search orders"
                className="h-11 w-full rounded-full border border-line bg-ivory pr-4 pl-10 text-sm outline-none focus:border-cocoa"
              />
            </div>
          </div>
          <div className="mb-4 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Filter by status">
            {(["all", ...statuses] as const).map((s) => (
              <button
                key={s}
                type="button"
                role="tab"
                aria-selected={filter === s}
                onClick={() => setFilter(s)}
                className={cn(
                  "shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                  filter === s ? "border-cocoa bg-cocoa text-ivory" : "border-line bg-ivory hover:border-cocoa/50",
                )}
              >
                {s === "all" ? `All (${data.orders.length})` : `${statusLabel(s)} (${count(s)})`}
              </button>
            ))}
          </div>

          {orders.length === 0 ? (
            <EmptyPanel
              title={data.orders.length ? "No orders match" : "No orders yet"}
              text={data.orders.length ? "Try another filter or search term." : "When customers check out, their orders appear here."}
            />
          ) : (
            <div className="overflow-hidden rounded-2xl border border-line bg-ivory">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line bg-cream/60 text-xs text-muted">
                  <tr>
                    <th className="px-4 py-3 font-medium">Order</th>
                    <th className="px-4 py-3 font-medium max-sm:hidden">Customer</th>
                    <th className="px-4 py-3 text-right font-medium">Total</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr
                      key={o.id}
                      onClick={() => setSelectedId(o.id)}
                      className={cn("cursor-pointer border-b border-line/70 last:border-0 hover:bg-blush-soft/50", o.id === selectedId && "bg-blush-soft/70")}
                    >
                      <td className="px-4 py-3">
                        <button type="button" onClick={() => setSelectedId(o.id)} className="text-left font-medium tabular-nums">
                          {o.reference}
                        </button>
                        <span className="block text-xs text-muted">{fmtDateTime(o.createdAt)}</span>
                        <span className="block text-xs text-muted sm:hidden">{o.fullName}</span>
                      </td>
                      <td className="px-4 py-3 max-sm:hidden">
                        {o.fullName}
                        <span className="block text-xs text-muted">
                          {o.city} · {o.paymentMethod === "cod" ? "COD" : "UPI"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {formatPrice(o.total)}
                        <span className="block">
                          <StatusPill status={o.paymentStatus} />
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <StatusPill status={o.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {selected ? (
          <OrderDetail key={selected.id} order={selected} onClose={() => setSelectedId(null)} reload={reload} />
        ) : (
          data.orders.length > 0 && (
            <aside className="hidden h-fit rounded-2xl border border-dashed border-line px-6 py-12 text-center text-sm text-muted xl:block">
              Select an order to see its details.
            </aside>
          )
        )}
      </div>
    </>
  );
}

function OrderDetail({ order, onClose, reload }: { order: AdminOrder; onClose: () => void; reload: () => Promise<void> }) {
  const [note, setNote] = useState(order.adminNote ?? "");
  const [saving, setSaving] = useState(false);
  const digits = order.phone.replace(/\D/g, "");

  const update = async (patch: Parameters<typeof adminService.updateOrder>[1], msg: string) => {
    setSaving(true);
    try {
      await adminService.updateOrder(order.id, patch);
      await reload();
      toast.success(msg);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not update the order");
    } finally {
      setSaving(false);
    }
  };

  return (
    <aside className="h-fit rounded-2xl border border-line bg-ivory p-5 sm:p-6 xl:sticky xl:top-6" aria-label={`Order ${order.reference}`}>
      <button type="button" onClick={onClose} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink xl:hidden">
        <ArrowLeft className="size-4" aria-hidden /> All orders
      </button>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-sans text-lg font-semibold tabular-nums">{order.reference}</h2>
          <p className="text-xs text-muted">{fmtDateTime(order.createdAt)}</p>
        </div>
        <StatusPill status={order.status} />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <label className="text-xs text-muted">
          Order status
          <Select value={order.status} disabled={saving} onChange={(e) => update({ status: e.target.value as OrderStatus }, "Order status updated")} className="mt-1 h-10 text-ink">
            {statuses.map((s) => (
              <option key={s} value={s}>
                {statusLabel(s)}
              </option>
            ))}
          </Select>
        </label>
        <label className="text-xs text-muted">
          Payment ({order.paymentMethod === "cod" ? "Cash on delivery" : "UPI"})
          <Select value={order.paymentStatus} disabled={saving} onChange={(e) => update({ paymentStatus: e.target.value as PaymentStatus }, "Payment status updated")} className="mt-1 h-10 text-ink">
            {payments.map((s) => (
              <option key={s} value={s}>
                {statusLabel(s)}
              </option>
            ))}
          </Select>
        </label>
      </div>

      <section className="mt-6">
        <h3 className="font-sans text-xs font-medium tracking-wide text-muted uppercase">Customer</h3>
        <p className="mt-2 font-medium">{order.fullName}</p>
        <p className="mt-1 text-sm whitespace-pre-line text-muted">
          {order.address}
          {"\n"}
          {order.city}, {order.state} {order.pincode}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button asChild size="sm" variant="secondary">
            <a href={`tel:${order.phone}`}>
              <Phone /> {order.phone}
            </a>
          </Button>
          <Button asChild size="sm" variant="secondary">
            <a href={`https://wa.me/91${digits.slice(-10)}?text=${encodeURIComponent(`Hi ${order.fullName.split(" ")[0]}, thank you for your Twists & Tassels order ${order.reference}!`)}`} target="_blank" rel="noreferrer">
              <WhatsAppIcon className="size-4" /> WhatsApp
            </a>
          </Button>
          <Button asChild size="sm" variant="secondary">
            <a href={`mailto:${order.email}?subject=${encodeURIComponent(`Your order ${order.reference}`)}`}>
              <Mail /> Email
            </a>
          </Button>
        </div>
        {order.paymentReference && (
          <p className="mt-3 rounded-xl bg-lavender-soft p-3 text-sm">
            <span className="font-medium">UPI transaction ID (UTR):</span> <span className="tabular-nums select-all">{order.paymentReference}</span>
            <span className="mt-0.5 block text-xs text-muted">Check this in your bank or UPI app, then set payment to “Paid”.</span>
          </p>
        )}
        {order.notes && (
          <p className="mt-3 rounded-xl bg-cream p-3 text-sm">
            <span className="font-medium">Customer note:</span> {order.notes}
          </p>
        )}
      </section>

      <section className="mt-6">
        <h3 className="font-sans text-xs font-medium tracking-wide text-muted uppercase">Items</h3>
        <ul className="mt-2 divide-y divide-line">
          {order.items.map((i, idx) => (
            <li key={`${i.productId}-${idx}`} className="flex gap-3 py-3">
              <ProductImage src={i.image} alt={i.name} className="size-14 shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-medium">{i.name}</p>
                <p className="text-xs text-muted">
                  {i.quantity} × {formatPrice(i.price)}
                  {i.color && ` · ${i.color}`}
                </p>
                {i.customization && <p className="mt-1 text-xs">“{i.customization}”</p>}
              </div>
              <p className="text-sm tabular-nums">{formatPrice(i.price * i.quantity)}</p>
            </li>
          ))}
        </ul>
        <dl className="space-y-1 border-t border-line pt-3 text-sm tabular-nums">
          <div className="flex justify-between text-muted">
            <dt>Subtotal</dt>
            <dd>{formatPrice(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between text-muted">
            <dt>Shipping</dt>
            <dd>{order.shipping ? formatPrice(order.shipping) : "Free"}</dd>
          </div>
          <div className="flex justify-between font-semibold">
            <dt>Total</dt>
            <dd>{formatPrice(order.total)}</dd>
          </div>
        </dl>
      </section>

      <section className="mt-6">
        <label htmlFor="admin-note" className="text-xs font-medium tracking-wide text-muted uppercase">
          Private note
        </label>
        <Textarea id="admin-note" value={note} onChange={(e) => setNote(e.target.value)} rows={3} className="mt-2 min-h-20" placeholder="Courier tracking number, payment reference…" />
        <Button size="sm" className="mt-2" loading={saving} disabled={note === (order.adminNote ?? "")} onClick={() => update({ adminNote: note }, "Note saved")}>
          Save note
        </Button>
      </section>
    </aside>
  );
}
