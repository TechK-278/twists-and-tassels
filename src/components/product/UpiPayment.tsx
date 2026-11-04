import { useMemo, useState } from "react";
import { renderSVG } from "uqr";
import { CheckCircle2, Copy, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { orderService } from "@/services/orderService";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form-controls";
import { formatPrice } from "@/utils/format";

interface Props {
  reference: string;
  amount: number;
  phone: string;
  upiId: string;
  payeeName: string;
}

/** UPI payment step: QR with the exact amount, UPI ID to copy, app deep link, then the customer enters their UTR. */
export function UpiPayment({ reference, amount, phone, upiId, payeeName }: Props) {
  const link = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(payeeName)}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(`Order ${reference}`)}`;
  // Generated locally from our own data, so injecting the SVG string is safe.
  const qr = useMemo(() => renderSVG(link, { border: 2, pixelSize: 8, whiteColor: "#FFFDFC", blackColor: "#45352F" }), [link]);
  const [utr, setUtr] = useState("");
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const copy = (text: string, what: string) =>
    navigator.clipboard.writeText(text).then(
      () => toast.success(`${what} copied`),
      () => toast.error("Couldn't copy — please select and copy it manually"),
    );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(undefined);
    setSaving(true);
    try {
      await orderService.submitUpiPayment(reference, utr.trim(), phone);
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (done)
    return (
      <div className="mt-8 rounded-3xl border border-line bg-sage-soft p-6 text-left" role="status">
        <p className="flex items-center gap-2 font-medium">
          <CheckCircle2 className="size-5 text-cocoa" aria-hidden /> Payment details received
        </p>
        <p className="mt-1 text-sm text-muted">We'll verify your UPI payment and confirm your order shortly.</p>
      </div>
    );

  return (
    <section className="mt-8 rounded-3xl border border-line bg-ivory p-6 text-left sm:p-8" aria-labelledby="upi-heading">
      <h2 id="upi-heading" className="text-2xl">
        Pay {formatPrice(amount)} by UPI
      </h2>
      <p className="mt-1 text-sm text-muted">Scan with any UPI app: Google Pay, PhonePe, Paytm or BHIM. The amount and order number are already filled in.</p>

      <div className="mt-6 grid items-center gap-6 sm:grid-cols-[200px_minmax(0,1fr)]">
        <div
          className="mx-auto w-48 overflow-hidden rounded-2xl border border-line bg-ivory p-2 sm:w-full [&_svg]:h-auto [&_svg]:w-full"
          role="img"
          aria-label={`UPI QR code to pay ${formatPrice(amount)} to ${payeeName}`}
          dangerouslySetInnerHTML={{ __html: qr }}
        />
        <div className="space-y-4">
          <div>
            <p className="text-xs text-muted">UPI ID</p>
            <div className="mt-1 flex items-center gap-2">
              <span className="min-w-0 truncate font-medium">{upiId}</span>
              <Button type="button" size="sm" variant="secondary" onClick={() => copy(upiId, "UPI ID")}>
                <Copy /> Copy
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-muted">Pay to</p>
              <p className="font-medium">{payeeName}</p>
            </div>
            <div>
              <p className="text-xs text-muted">Amount</p>
              <p className="font-medium tabular-nums">{formatPrice(amount)}</p>
            </div>
          </div>
          <Button asChild className="w-full mouse:hidden">
            <a href={link}>
              <Smartphone /> Pay with UPI app
            </a>
          </Button>
        </div>
      </div>

      <form onSubmit={submit} noValidate className="mt-6 border-t border-line pt-6">
        <Field id="utr" label="After paying, enter your UPI transaction ID (UTR)" error={error} hint="It's the 12-digit number in your payment app's receipt.">
          <Input value={utr} onChange={(e) => setUtr(e.target.value.replace(/\s/g, ""))} inputMode="numeric" maxLength={22} placeholder="e.g. 412345678901" />
        </Field>
        <Button type="submit" className="mt-4" loading={saving} disabled={utr.trim().length < 10}>
          I've paid — submit
        </Button>
      </form>
    </section>
  );
}
