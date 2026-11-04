import { useState } from "react";
import { toast } from "sonner";
import { adminService, type StoreSettings } from "@/services/adminService";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form-controls";
import { Section } from "./ProductsPanel";
import { PanelHeader, useAdmin } from "./shared";

export default function SettingsPanel() {
  const { data, reload } = useAdmin();
  const [s, setS] = useState<StoreSettings>(data.settings);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const contact = (k: keyof StoreSettings["contact"], v: string) => setS({ ...s, contact: { ...s.contact, [k]: v } });
  const shipping = (k: keyof StoreSettings["shipping"], v: string | number) => setS({ ...s, shipping: { ...s.shipping, [k]: v } });
  const payment = (k: keyof StoreSettings["payment"], v: string) => setS({ ...s, payment: { ...s.payment, [k]: v } });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(undefined);
    setSaving(true);
    try {
      await adminService.saveSettings(s);
      await reload();
      toast.success("Settings saved", { description: "The site updates within a minute." });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="max-w-3xl">
      <PanelHeader title="Store settings" description="Contact details, UPI payments and shipping charges." actions={<Button type="submit" loading={saving}>Save settings</Button>} />
      {error && (
        <p role="alert" className="mb-6 rounded-xl border border-danger/30 bg-blush-soft px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}
      <div className="space-y-6">
        <Section title="Contact details" description="Leave a field empty to hide it; customers are then pointed to Instagram.">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="s-email" label="Email">
              <Input type="email" value={s.contact.email} onChange={(e) => contact("email", e.target.value.trim())} placeholder="hello@yourdomain.com" />
            </Field>
            <Field id="s-wa" label="WhatsApp number" hint="Digits with country code, e.g. 919876543210">
              <Input inputMode="numeric" value={s.contact.whatsapp} onChange={(e) => contact("whatsapp", e.target.value.replace(/\D/g, ""))} />
            </Field>
            <Field id="s-phone" label="Phone (as shown)" hint="e.g. +91 98765 43210">
              <Input value={s.contact.phone} onChange={(e) => contact("phone", e.target.value)} />
            </Field>
            <Field id="s-loc" label="City / location">
              <Input value={s.contact.location} onChange={(e) => contact("location", e.target.value)} />
            </Field>
            <Field id="s-resp" label="Response time message" className="sm:col-span-2">
              <Input value={s.contact.responseTime} onChange={(e) => contact("responseTime", e.target.value)} />
            </Field>
          </div>
        </Section>
        <Section title="UPI payments" description="When a UPI ID is set, customers who choose UPI see a QR code with the exact amount right after ordering.">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="s-upi" label="Your UPI ID" hint="e.g. yourname@okaxis. Leave empty to share UPI details manually.">
              <Input value={s.payment.upiId} onChange={(e) => payment("upiId", e.target.value.trim())} autoComplete="off" />
            </Field>
            <Field id="s-payee" label="Name shown when paying" hint="Should match the name on your UPI account.">
              <Input value={s.payment.payeeName} onChange={(e) => payment("payeeName", e.target.value)} required />
            </Field>
          </div>
        </Section>
        <Section title="Shipping" description="Applied to every order at checkout.">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="s-rate" label="Shipping charge (₹)">
              <Input type="number" min={0} value={s.shipping.flatRate} onChange={(e) => shipping("flatRate", Number(e.target.value))} required />
            </Field>
            <Field id="s-free" label="Free shipping above (₹)">
              <Input type="number" min={0} value={s.shipping.freeShippingThreshold} onChange={(e) => shipping("freeShippingThreshold", Number(e.target.value))} required />
            </Field>
            <Field id="s-dispatch" label="Dispatch time (ready pieces)" className="sm:col-span-2">
              <Input value={s.shipping.estimatedDispatch} onChange={(e) => shipping("estimatedDispatch", e.target.value)} />
            </Field>
            <Field id="s-mto" label="Made-to-order note" className="sm:col-span-2">
              <Input value={s.shipping.madeToOrderNote} onChange={(e) => shipping("madeToOrderNote", e.target.value)} />
            </Field>
            <Field id="s-delivery" label="Delivery time" className="sm:col-span-2">
              <Input value={s.shipping.estimatedDelivery} onChange={(e) => shipping("estimatedDelivery", e.target.value)} />
            </Field>
          </div>
        </Section>
      </div>
    </form>
  );
}
