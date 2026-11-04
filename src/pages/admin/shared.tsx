import type { ReactNode } from "react";
import { useOutletContext } from "react-router-dom";
import type { AdminData } from "@/services/adminService";
import { formatDMY } from "@/utils/date";
import { cn } from "@/utils/cn";

export interface AdminContext {
  data: AdminData;
  reload: () => Promise<void>;
}
export const useAdmin = () => useOutletContext<AdminContext>();

export const fmtDateTime = (iso: string) => {
  const d = new Date(iso);
  return `${formatDMY(d)}, ${d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`;
};

const tones = {
  new: "bg-blush-soft text-cocoa-dark",
  active: "bg-lavender-soft text-ink",
  good: "bg-sage-soft text-ink",
  muted: "bg-line/60 text-muted",
} as const;

const statusTone: Record<string, keyof typeof tones> = {
  new: "new",
  confirmed: "active",
  in_progress: "active",
  shipped: "active",
  delivered: "good",
  done: "good",
  paid: "good",
  cancelled: "muted",
  archived: "muted",
  refunded: "muted",
  unpaid: "new",
  verifying: "active",
  hidden: "muted",
  live: "good",
};

export const statusLabel = (s: string) => s.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());

export function StatusPill({ status, label }: { status: string; label?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap", tones[statusTone[status] ?? "muted"])}>
      {label ?? statusLabel(status)}
    </span>
  );
}

export function PanelHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-sans text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function EmptyPanel({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-ivory px-6 py-14 text-center">
      <p className="font-medium">{title}</p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-muted">{text}</p>
    </div>
  );
}

/** Splits a textarea into trimmed non-empty lines, and back. */
export const toLines = (v: string) => v.split("\n").map((l) => l.trim()).filter(Boolean);
export const fromLines = (v?: string[]) => (v ?? []).join("\n");

export const slugify = (v: string) =>
  v.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
