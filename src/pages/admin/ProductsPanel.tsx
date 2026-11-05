import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ChevronLeft, ChevronRight, ImagePlus, Plus, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import type { Availability, CategorySlug, Product, ProductColor } from "@/types";
import { categories, categoryName } from "@/data/categories";
import { adminService } from "@/services/adminService";
import { uploadImage } from "@/services/customOrderService";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form-controls";
import { ProductImage } from "@/components/shared/ProductImage";
import { formatPrice } from "@/utils/format";
import { cn } from "@/utils/cn";
import { EmptyPanel, PanelHeader, StatusPill, fromLines, slugify, toLines, useAdmin } from "./shared";

const availabilityLabel: Record<Availability, string> = {
  in_stock: "Ready to ship",
  made_to_order: "Made to order",
  out_of_stock: "Out of stock",
};

export default function ProductsPanel() {
  const { data } = useAdmin();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<CategorySlug | "">("");
  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return data.products.filter(({ product: p }) => (!cat || p.category === cat) && (!term || p.name.toLowerCase().includes(term)));
  }, [data.products, q, cat]);

  return (
    <>
      <PanelHeader
        title="Products"
        description={`${data.products.length} products · ${data.products.filter((p) => p.active).length} visible in the shop`}
        actions={
          <Button asChild>
            <Link to="/admin/products/new">
              <Plus /> Add product
            </Link>
          </Button>
        }
      />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search products…"
            aria-label="Search products"
            className="h-11 w-full rounded-full border border-line bg-ivory pr-4 pl-10 text-sm outline-none focus:border-cocoa"
          />
        </div>
        <Select value={cat} onChange={(e) => setCat(e.target.value as CategorySlug | "")} aria-label="Filter by category" wrapperClassName="sm:w-52">
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.displayName}
            </option>
          ))}
        </Select>
      </div>

      {rows.length === 0 ? (
        <EmptyPanel title="No products found" text="Try another search, or add a new product." />
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-ivory">
          {rows.map(({ product: p, active }) => (
            <li key={p.id}>
              <Link to={`/admin/products/${p.id}`} className="flex items-center gap-4 px-4 py-3 hover:bg-blush-soft/50">
                <ProductImage src={p.images[0]} alt="" className="size-14 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{p.name}</p>
                  <p className="text-xs text-muted">
                    {categoryName(p.category)} · {availabilityLabel[p.availability]}
                  </p>
                </div>
                <p className="text-sm tabular-nums">{formatPrice(p.price)}</p>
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

const today = () => new Date().toISOString().slice(0, 10);
const blank = (): Product => ({
  id: "",
  slug: "",
  name: "",
  shortDescription: "",
  description: "",
  price: 0,
  category: "flowers",
  images: [],
  colors: [],
  customizable: true,
  customizationOptions: [],
  details: [],
  featured: false,
  bestSeller: false,
  isNew: true,
  availability: "made_to_order",
  createdAt: today(),
  tags: [],
});

// Keyed by id so switching between items resets the form.
export function ProductEditor() {
  const { id = "new" } = useParams();
  return <ProductEditorForm key={id} id={id} />;
}

function ProductEditorForm({ id }: { id: string }) {
  const { data, reload } = useAdmin();
  const navigate = useNavigate();
  const existing = data.products.find((r) => r.product.id === id);
  const isNew = id === "new";

  const [p, setP] = useState<Product>(existing?.product ?? blank());
  const [active, setActive] = useState(existing?.active ?? true);
  const [text, setText] = useState({
    details: fromLines(existing?.product.details),
    options: fromLines(existing?.product.customizationOptions),
    tags: (existing?.product.tags ?? []).join(", "),
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string>();

  if (!isNew && !existing) return <EmptyPanel title="Product not found" text="It may have been deleted." />;

  const set = <K extends keyof Product>(k: K, v: Product[K]) => setP((prev) => ({ ...prev, [k]: v }));
  const setName = (name: string) =>
    setP((prev) => ({ ...prev, name, ...(isNew ? { slug: slugify(name), id: `tt-${slugify(name).slice(0, 30)}` } : {}) }));

  const addImages = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const urls = await Promise.all([...files].map((f) => uploadImage(f, "products")));
      setP((prev) => ({ ...prev, images: [...prev.images, ...urls] }));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };
  const moveImage = (i: number, dir: -1 | 1) =>
    setP((prev) => {
      const images = [...prev.images];
      [images[i], images[i + dir]] = [images[i + dir], images[i]];
      return { ...prev, images };
    });
  const setColor = (i: number, patch: Partial<ProductColor>) => set("colors", p.colors.map((c, j) => (j === i ? { ...c, ...patch } : c)));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(undefined);
    // The API upserts by id, so a new product must never reuse an existing id.
    let newId = p.id;
    for (let n = 2; isNew && data.products.some((r) => r.product.id === newId); n++) newId = `${p.id}-${n}`;
    const product: Product = {
      ...p,
      id: newId,
      compareAtPrice: p.compareAtPrice || undefined,
      details: toLines(text.details),
      customizationOptions: toLines(text.options),
      tags: text.tags.split(",").map((t) => t.trim()).filter(Boolean),
    };
    setSaving(true);
    try {
      await adminService.saveProduct(product, active);
      await reload();
      toast.success(isNew ? "Product added" : "Product saved", { description: "The shop updates within a minute." });
      if (isNew) navigate(`/admin/products/${product.id}`, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!confirmDelete) return setConfirmDelete(true);
    try {
      await adminService.deleteProduct(p.id);
      await reload();
      toast.success("Product deleted");
      navigate("/admin/products");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not delete");
    }
  };

  return (
    <form onSubmit={save} className="max-w-4xl">
      <Link to="/admin/products" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden /> All products
      </Link>
      <PanelHeader
        title={isNew ? "Add product" : p.name || "Edit product"}
        actions={
          <>
            {!isNew && (
              <Button asChild variant="ghost">
                <a href={`/product/${p.slug}`} target="_blank" rel="noreferrer">
                  View in shop
                </a>
              </Button>
            )}
            <Button type="submit" loading={saving} disabled={uploading}>
              Save product
            </Button>
          </>
        }
      />
      {error && (
        <p role="alert" className="mb-6 rounded-xl border border-danger/30 bg-blush-soft px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}

      <div className="space-y-6">
        <Section title="Basics">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="p-name" label="Product name" required className="sm:col-span-2">
              <Input value={p.name} onChange={(e) => setName(e.target.value)} required maxLength={120} />
            </Field>
            <Field id="p-category" label="Category" required>
              <Select value={p.category} onChange={(e) => set("category", e.target.value as CategorySlug)}>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.displayName}
                  </option>
                ))}
              </Select>
            </Field>
            <Field id="p-slug" label="Web address" hint={`Shown as /product/${p.slug || "…"}`}>
              <Input value={p.slug} onChange={(e) => set("slug", slugify(e.target.value))} required pattern="[a-z0-9\-]{2,80}" />
            </Field>
            <Field id="p-short" label="Short description" hint="One line, shown in quick view and search." className="sm:col-span-2">
              <Input value={p.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} required maxLength={240} />
            </Field>
            <Field id="p-desc" label="Full description" className="sm:col-span-2">
              <Textarea value={p.description} onChange={(e) => set("description", e.target.value)} required rows={5} maxLength={4000} />
            </Field>
          </div>
        </Section>

        <Section title="Price & availability">
          <div className="grid gap-5 sm:grid-cols-3">
            <Field id="p-price" label="Price (₹)" required>
              <Input type="number" inputMode="numeric" min={1} step={1} value={p.price || ""} onChange={(e) => set("price", Number(e.target.value))} required />
            </Field>
            <Field id="p-compare" label="Original price (₹)" hint="Optional. Shows a Sale label when higher than the price.">
              <Input type="number" inputMode="numeric" min={1} step={1} value={p.compareAtPrice ?? ""} onChange={(e) => set("compareAtPrice", e.target.value ? Number(e.target.value) : undefined)} />
            </Field>
            <Field id="p-avail" label="Availability">
              <Select value={p.availability} onChange={(e) => set("availability", e.target.value as Availability)}>
                {Object.entries(availabilityLabel).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
            <Check label="Visible in shop" checked={active} onChange={setActive} />
            <Check label="Best seller" checked={p.bestSeller} onChange={(v) => set("bestSeller", v)} />
            <Check label="New arrival" checked={p.isNew} onChange={(v) => set("isNew", v)} />
            <Check label="Featured" checked={p.featured} onChange={(v) => set("featured", v)} />
          </div>
        </Section>

        <Section title="Photos" description="The first photo is the cover. JPG, PNG or WEBP, up to 5 MB each.">
          <ul className="flex flex-wrap gap-3">
            {p.images.map((src, i) => (
              <li key={src} className="relative w-28">
                <ProductImage src={src} alt={`Photo ${i + 1}`} className="aspect-[4/5] rounded-xl" />
                {i === 0 && <span className="absolute top-1.5 left-1.5 rounded-full bg-ivory px-2 py-0.5 text-[0.65rem] font-medium">Cover</span>}
                <div className="mt-1 flex justify-between">
                  <IconBtn label="Move left" disabled={i === 0} onClick={() => moveImage(i, -1)}>
                    <ChevronLeft />
                  </IconBtn>
                  <IconBtn label="Remove photo" onClick={() => set("images", p.images.filter((_, j) => j !== i))}>
                    <X />
                  </IconBtn>
                  <IconBtn label="Move right" disabled={i === p.images.length - 1} onClick={() => moveImage(i, 1)}>
                    <ChevronRight />
                  </IconBtn>
                </div>
              </li>
            ))}
            <li>
              <label className={cn("grid aspect-[4/5] w-28 cursor-pointer place-items-center rounded-xl border border-dashed border-line bg-cream text-center text-xs text-muted hover:border-cocoa", uploading && "animate-shimmer")}>
                <span>
                  <ImagePlus className="mx-auto mb-1 size-5 text-cocoa" aria-hidden />
                  {uploading ? "Uploading…" : "Add photos"}
                </span>
                <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" disabled={uploading} onChange={(e) => { addImages(e.target.files); e.target.value = ""; }} />
              </label>
            </li>
          </ul>
        </Section>

        <Section title="Colours" description="Customers pick one of these on the product page.">
          <ul className="space-y-2">
            {p.colors.map((c, i) => (
              <li key={i} className="flex items-center gap-2">
                <input type="color" value={c.hex} onChange={(e) => setColor(i, { hex: e.target.value })} aria-label={`Colour ${i + 1}`} className="size-11 shrink-0 cursor-pointer rounded-xl border border-line bg-ivory p-1" />
                <Input value={c.name} onChange={(e) => setColor(i, { name: e.target.value })} placeholder="Colour name, e.g. Blush Pink" aria-label={`Colour ${i + 1} name`} required maxLength={40} />
                <IconBtn label="Remove colour" onClick={() => set("colors", p.colors.filter((_, j) => j !== i))}>
                  <Trash2 />
                </IconBtn>
              </li>
            ))}
          </ul>
          <Button type="button" variant="secondary" size="sm" className="mt-3" onClick={() => set("colors", [...p.colors, { name: "", hex: "#ebcfcb" }])}>
            <Plus /> Add colour
          </Button>
        </Section>

        <Section title="Details & personalisation">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="p-details" label="Product details" hint="One per line, e.g. Approx. 30 cm tall">
              <Textarea value={text.details} onChange={(e) => setText({ ...text, details: e.target.value })} rows={5} />
            </Field>
            <Field id="p-options" label="Personalisation options" hint="One per line. Leave empty if not customisable.">
              <Textarea value={text.options} onChange={(e) => setText({ ...text, options: e.target.value })} rows={5} />
            </Field>
            <Field id="p-tags" label="Search keywords" hint="Comma separated, e.g. rose, valentine, gift">
              <Input value={text.tags} onChange={(e) => setText({ ...text, tags: e.target.value })} />
            </Field>
            <div className="flex items-end pb-3">
              <Check label="Customers can add a personalisation note" checked={p.customizable} onChange={(v) => set("customizable", v)} />
            </div>
          </div>
        </Section>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
          {!isNew ? (
            <Button type="button" variant="ghost" className="text-danger hover:bg-blush-soft" onClick={remove} onBlur={() => setConfirmDelete(false)}>
              <Trash2 /> {confirmDelete ? "Click again to delete permanently" : "Delete product"}
            </Button>
          ) : (
            <span />
          )}
          <Button type="submit" loading={saving} disabled={uploading}>
            Save product
          </Button>
        </div>
      </div>
    </form>
  );
}

export function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-ivory p-5 sm:p-6">
      <h2 className="font-sans text-base font-semibold">{title}</h2>
      {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-4 accent-cocoa" />
      {label}
    </label>
  );
}

export function IconBtn({ label, children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button type="button" aria-label={label} title={label} className="grid size-9 place-items-center rounded-full text-muted hover:bg-blush-soft hover:text-ink disabled:opacity-30 [&_svg]:size-4" {...props}>
      {children}
    </button>
  );
}
