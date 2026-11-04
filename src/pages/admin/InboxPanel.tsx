import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { ChevronDown, Copy, Mail, Phone } from "lucide-react";
import { toast } from "sonner";
import { adminService, type Submission, type SubmissionStatus, type SubmissionType } from "@/services/adminService";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/form-controls";
import { WhatsAppIcon } from "@/components/shared/Primitives";
import { cn } from "@/utils/cn";
import { EmptyPanel, PanelHeader, StatusPill, fmtDateTime, statusLabel, useAdmin } from "./shared";

const meta: Record<SubmissionType, { title: string; description: string; empty: string }> = {
  "custom-order": { title: "Custom requests", description: "Personalised piece requests from the Custom Orders page.", empty: "Requests from the Custom Orders form appear here." },
  workshop: { title: "Workshop sign-ups", description: "People who registered interest in a workshop.", empty: "Sign-ups from the Workshops page appear here." },
  contact: { title: "Messages", description: "Messages from the Contact page.", empty: "Messages from the Contact form appear here." },
  newsletter: { title: "Subscribers", description: "Emails from the newsletter form on the home page.", empty: "Newsletter sign-ups appear here." },
};

const labels: Record<string, string> = {
  name: "Name",
  email: "Email",
  phone: "Phone",
  productType: "Product type",
  preferredColor: "Preferred colour",
  occasion: "Occasion",
  budget: "Budget",
  deliveryDate: "Needed by",
  details: "Details",
  workshopId: "Workshop",
  experience: "Experience",
  seats: "Seats",
  message: "Message",
  subject: "Subject",
};

const statuses: SubmissionStatus[] = ["new", "in_progress", "done", "archived"];
type View = "open" | "done" | "archived" | "all";

export default function InboxPanel() {
  const { type = "contact" } = useParams() as { type: SubmissionType };
  const { data, reload } = useAdmin();
  const [view, setView] = useState<View>("open");
  const m = meta[type] ?? meta.contact;
  const all = useMemo(() => data.submissions.filter((s) => s.type === type), [data.submissions, type]);

  if (type === "newsletter") {
    const emails = all.map((s) => String(s.data.email));
    return (
      <>
        <PanelHeader
          title={m.title}
          description={`${emails.length} subscribers`}
          actions={
            emails.length > 0 && (
              <Button variant="secondary" onClick={() => navigator.clipboard.writeText(emails.join(", ")).then(() => toast.success("Emails copied"))}>
                <Copy /> Copy all emails
              </Button>
            )
          }
        />
        {all.length === 0 ? (
          <EmptyPanel title="No subscribers yet" text={m.empty} />
        ) : (
          <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-ivory">
            {all.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                <a href={`mailto:${s.data.email}`} className="truncate hover:text-cocoa">
                  {String(s.data.email)}
                </a>
                <span className="shrink-0 text-xs text-muted">{fmtDateTime(s.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </>
    );
  }

  const visible = all.filter((s) =>
    view === "all" ? true : view === "open" ? s.status === "new" || s.status === "in_progress" : s.status === view,
  );
  const workshopTitle = (id: unknown) => data.workshops.find((w) => w.workshop.id === id)?.workshop.title ?? String(id);

  return (
    <>
      <PanelHeader title={m.title} description={m.description} />
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Filter">
        {(["open", "done", "archived", "all"] as const).map((v) => (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={view === v}
            onClick={() => setView(v)}
            className={cn("shrink-0 rounded-full border px-3.5 py-1.5 text-sm", view === v ? "border-cocoa bg-cocoa text-ivory" : "border-line bg-ivory hover:border-cocoa/50")}
          >
            {v === "open" ? "Open" : statusLabel(v)}
          </button>
        ))}
      </div>
      {visible.length === 0 ? (
        <EmptyPanel title={all.length ? "Nothing here" : "Nothing yet"} text={all.length ? "Try another filter." : m.empty} />
      ) : (
        <ul className="space-y-3">
          {visible.map((s) => (
            <Item key={s.id} s={s} reload={reload} workshopTitle={workshopTitle} />
          ))}
        </ul>
      )}
    </>
  );
}

function Item({ s, reload, workshopTitle }: { s: Submission; reload: () => Promise<void>; workshopTitle: (id: unknown) => string }) {
  const [open, setOpen] = useState(s.status === "new");
  const [saving, setSaving] = useState(false);
  const d = s.data;
  const phone = String(d.phone ?? "");
  const images = (d.referenceImages as string[] | undefined) ?? [];
  const summary = (d.subject ?? d.productType ?? workshopTitle(d.workshopId)) as string;

  const setStatus = async (status: SubmissionStatus) => {
    setSaving(true);
    try {
      await adminService.updateSubmission(s.id, status);
      await reload();
      toast.success(`Marked as ${statusLabel(status).toLowerCase()}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not update");
    } finally {
      setSaving(false);
    }
  };

  return (
    <li className="rounded-2xl border border-line bg-ivory">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center gap-3 px-4 py-3 text-left">
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">
            {String(d.name ?? "")} <span className="font-normal text-muted">· {summary}</span>
          </p>
          <p className="text-xs text-muted">
            {s.reference} · {fmtDateTime(s.createdAt)}
          </p>
        </div>
        <StatusPill status={s.status} />
        <ChevronDown className={cn("size-4 shrink-0 text-muted transition-transform", open && "rotate-180")} aria-hidden />
      </button>
      {open && (
        <div className="border-t border-line px-4 py-4">
          <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
            {Object.entries(d)
              .filter(([k, v]) => k !== "referenceImages" && v !== "" && v != null)
              .map(([k, v]) => (
                <div key={k} className={cn((k === "details" || k === "message") && "sm:col-span-2")}>
                  <dt className="text-xs text-muted">{labels[k] ?? k}</dt>
                  <dd className="whitespace-pre-line">{k === "workshopId" ? workshopTitle(v) : String(v)}</dd>
                </div>
              ))}
          </dl>
          {images.length > 0 && (
            <div className="mt-4">
              <p className="text-xs text-muted">Reference photos</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {images.map((src) => (
                  <a key={src} href={src} target="_blank" rel="noreferrer">
                    <img src={src} alt="Reference" className="size-24 rounded-xl object-cover" loading="lazy" />
                  </a>
                ))}
              </div>
            </div>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {phone && (
              <>
                <Button asChild size="sm" variant="secondary">
                  <a href={`tel:${phone}`}>
                    <Phone /> Call
                  </a>
                </Button>
                <Button asChild size="sm" variant="secondary">
                  <a href={`https://wa.me/91${phone.replace(/\D/g, "").slice(-10)}`} target="_blank" rel="noreferrer">
                    <WhatsAppIcon className="size-4" /> WhatsApp
                  </a>
                </Button>
              </>
            )}
            <Button asChild size="sm" variant="secondary">
              <a href={`mailto:${d.email}?subject=${encodeURIComponent(`Re: ${summary} (${s.reference})`)}`}>
                <Mail /> Reply by email
              </a>
            </Button>
            <Select value={s.status} disabled={saving} onChange={(e) => setStatus(e.target.value as SubmissionStatus)} aria-label="Status" wrapperClassName="ml-auto w-40" className="h-9">
              {statuses.map((st) => (
                <option key={st} value={st}>
                  {statusLabel(st)}
                </option>
              ))}
            </Select>
          </div>
        </div>
      )}
    </li>
  );
}
