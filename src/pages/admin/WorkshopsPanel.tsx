import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ImagePlus, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Workshop } from "@/types";
import { adminService } from "@/services/adminService";
import { uploadImage } from "@/services/customOrderService";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form-controls";
import { ProductImage } from "@/components/shared/ProductImage";
import { formatPrice } from "@/utils/format";
import { Check, Section } from "./ProductsPanel";
import { EmptyPanel, PanelHeader, StatusPill, fromLines, slugify, toLines, useAdmin } from "./shared";

export default function WorkshopsPanel() {
  const { data } = useAdmin();
  const signups = (id: string) => data.submissions.filter((s) => s.type === "workshop" && s.data.workshopId === id).length;
  return (
    <>
      <PanelHeader
        title="Workshops"
        description="Announce dates, fees and seats. Sign-ups arrive under Workshop sign-ups."
        actions={
          <Button asChild>
            <Link to="/admin/workshops/new">
              <Plus /> Add workshop
            </Link>
          </Button>
        }
      />
      {data.workshops.length === 0 ? (
        <EmptyPanel title="No workshops yet" text="Add your first workshop to show it on the Workshops page." />
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-ivory">
          {data.workshops.map(({ workshop: w, active }) => (
            <li key={w.id}>
              <Link to={`/admin/workshops/${w.id}`} className="flex items-center gap-4 px-4 py-3 hover:bg-blush-soft/50">
                <ProductImage src={w.poster} alt="" className="size-14 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{w.title}</p>
                  <p className="text-xs text-muted">
                    {w.date} · {w.location} · {w.fee != null ? formatPrice(w.fee) : "Fee TBA"} · {signups(w.id)} sign-ups
                  </p>
                </div>
                <StatusPill status={w.status === "past" ? "archived" : "active"} label={w.status === "past" ? "Past" : "Upcoming"} />
                <span className="max-sm:hidden">
                  <StatusPill status={active ? "live" : "hidden"} label={active ? "Visible" : "Hidden"} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

const blank = (): Workshop => ({
  id: "",
  slug: "",
  title: "",
  summary: "",
  level: "Beginner",
  date: "",
  time: "",
  duration: "",
  location: "",
  fee: null,
  seatsTotal: null,
  seatsLeft: null,
  status: "upcoming",
  isPlaceholder: false,
  poster: "/images/products/purple-yellow-flower-pot-1.jpg",
  learn: [],
  materials: [],
});

const num = (v: string) => (v === "" ? null : Math.max(0, Math.round(Number(v))));

// Keyed by id so switching between items resets the form.
export function WorkshopEditor() {
  const { id = "new" } = useParams();
  return <WorkshopEditorForm key={id} id={id} />;
}

function WorkshopEditorForm({ id }: { id: string }) {
  const { data, reload } = useAdmin();
  const navigate = useNavigate();
  const existing = data.workshops.find((r) => r.workshop.id === id);
  const isNew = id === "new";
  const [w, setW] = useState<Workshop>(existing?.workshop ?? blank());
  const [active, setActive] = useState(existing?.active ?? true);
  const [lists, setLists] = useState({ learn: fromLines(existing?.workshop.learn), materials: fromLines(existing?.workshop.materials) });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string>();

  if (!isNew && !existing) return <EmptyPanel title="Workshop not found" text="It may have been deleted." />;

  const set = <K extends keyof Workshop>(k: K, v: Workshop[K]) => setW((prev) => ({ ...prev, [k]: v }));

  const upload = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    try {
      set("poster", await uploadImage(file, "workshops"));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(undefined);
    const base = isNew ? `ws-${slugify(w.title).slice(0, 40)}` : w.id;
    let newId = base;
    for (let n = 2; isNew && data.workshops.some((r) => r.workshop.id === newId); n++) newId = `${base}-${n}`;
    const workshop: Workshop = { ...w, id: newId, slug: isNew ? slugify(w.title) : w.slug, learn: toLines(lists.learn), materials: toLines(lists.materials) };
    setSaving(true);
    try {
      await adminService.saveWorkshop(workshop, active);
      await reload();
      toast.success(isNew ? "Workshop added" : "Workshop saved", { description: "The site updates within a minute." });
      if (isNew) navigate(`/admin/workshops/${workshop.id}`, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!confirmDelete) return setConfirmDelete(true);
    try {
      await adminService.deleteWorkshop(w.id);
      await reload();
      toast.success("Workshop deleted");
      navigate("/admin/workshops");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not delete");
    }
  };

  return (
    <form onSubmit={save} className="max-w-4xl">
      <Link to="/admin/workshops" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden /> All workshops
      </Link>
      <PanelHeader title={isNew ? "Add workshop" : w.title || "Edit workshop"} actions={<Button type="submit" loading={saving} disabled={uploading}>Save workshop</Button>} />
      {error && (
        <p role="alert" className="mb-6 rounded-xl border border-danger/30 bg-blush-soft px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}
      <div className="space-y-6">
        <Section title="Workshop">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="w-title" label="Title" required className="sm:col-span-2">
              <Input value={w.title} onChange={(e) => set("title", e.target.value)} required maxLength={140} />
            </Field>
            <Field id="w-summary" label="Summary" className="sm:col-span-2">
              <Textarea value={w.summary} onChange={(e) => set("summary", e.target.value)} required rows={3} maxLength={600} />
            </Field>
            <Field id="w-level" label="Level">
              <Select value={w.level} onChange={(e) => set("level", e.target.value as Workshop["level"])}>
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>All levels</option>
              </Select>
            </Field>
            <Field id="w-status" label="Status">
              <Select value={w.status} onChange={(e) => set("status", e.target.value as Workshop["status"])}>
                <option value="upcoming">Upcoming (accepting sign-ups)</option>
                <option value="past">Past</option>
              </Select>
            </Field>
          </div>
        </Section>

        <Section title="When, where & price" description="Write “To be announced” for anything not decided yet.">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="w-date" label="Date" hint="e.g. 13/12/2026">
              <Input value={w.date} onChange={(e) => set("date", e.target.value)} required maxLength={60} />
            </Field>
            <Field id="w-time" label="Time" hint="e.g. 4:00 PM – 7:00 PM">
              <Input value={w.time} onChange={(e) => set("time", e.target.value)} required maxLength={60} />
            </Field>
            <Field id="w-duration" label="Duration">
              <Input value={w.duration} onChange={(e) => set("duration", e.target.value)} required maxLength={60} />
            </Field>
            <Field id="w-location" label="Venue">
              <Input value={w.location} onChange={(e) => set("location", e.target.value)} required maxLength={120} />
            </Field>
            <Field id="w-fee" label="Fee (₹)" hint="Leave empty for “To be announced”.">
              <Input type="number" min={0} value={w.fee ?? ""} onChange={(e) => set("fee", num(e.target.value))} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field id="w-seats" label="Total seats">
                <Input type="number" min={0} value={w.seatsTotal ?? ""} onChange={(e) => set("seatsTotal", num(e.target.value))} />
              </Field>
              <Field id="w-left" label="Seats left">
                <Input type="number" min={0} value={w.seatsLeft ?? ""} onChange={(e) => set("seatsLeft", num(e.target.value))} />
              </Field>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
            <Check label="Visible on the website" checked={active} onChange={setActive} />
            <Check label="Show “Details to be confirmed” label" checked={w.isPlaceholder} onChange={(v) => set("isPlaceholder", v)} />
          </div>
        </Section>

        <Section title="Poster">
          <div className="flex items-end gap-4">
            <ProductImage src={w.poster} alt="Workshop poster" className="aspect-[4/5] w-32 rounded-xl" />
            <label className="cursor-pointer">
              <span className="inline-flex min-h-9 items-center gap-2 rounded-full border border-cocoa px-4 py-1.5 text-sm font-medium text-cocoa hover:bg-cocoa hover:text-ivory">
                <ImagePlus className="size-4" aria-hidden /> {uploading ? "Uploading…" : "Upload new poster"}
              </span>
              <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={uploading} onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
            </label>
          </div>
        </Section>

        <Section title="What's included">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="w-learn" label="What participants will learn" hint="One per line">
              <Textarea value={lists.learn} onChange={(e) => setLists({ ...lists, learn: e.target.value })} rows={5} />
            </Field>
            <Field id="w-materials" label="Materials included" hint="One per line">
              <Textarea value={lists.materials} onChange={(e) => setLists({ ...lists, materials: e.target.value })} rows={5} />
            </Field>
          </div>
        </Section>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
          {!isNew ? (
            <Button type="button" variant="ghost" className="text-danger hover:bg-blush-soft" onClick={remove} onBlur={() => setConfirmDelete(false)}>
              <Trash2 /> {confirmDelete ? "Click again to delete permanently" : "Delete workshop"}
            </Button>
          ) : (
            <span />
          )}
          <Button type="submit" loading={saving} disabled={uploading}>
            Save workshop
          </Button>
        </div>
      </div>
    </form>
  );
}
