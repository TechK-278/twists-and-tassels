import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PackageSearch, Search, SlidersHorizontal, X } from "lucide-react";
import type { CategorySlug, ProductQuery, SortOption } from "@/types";
import { categories } from "@/data/categories";
import { productService } from "@/services/productService";
import { useAsync } from "@/hooks/useAsync";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/form-controls";
import { Dialog, DialogDescription, DialogTitle, SheetContent } from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared/Primitives";
import { ProductGrid, ProductGridSkeleton } from "./ProductCard";
import { cn } from "@/utils/cn";
import { pluralize } from "@/utils/format";

const sortOptions: { value: SortOption; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name", label: "Name: A–Z" },
];

const priceRanges = [
  { id: "under-300", label: "Under ₹300", min: undefined, max: 299 },
  { id: "300-700", label: "₹300 – ₹700", min: 300, max: 700 },
  { id: "700-1500", label: "₹700 – ₹1,500", min: 701, max: 1500 },
  { id: "above-1500", label: "Above ₹1,500", min: 1501, max: undefined },
] as const;

type PriceRangeId = (typeof priceRanges)[number]["id"];

/** Product listing with search, filters and sorting — all state lives in the URL. */
export function ProductListing({ fixedCategory }: { fixedCategory?: CategorySlug }) {
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const search = params.get("q") ?? "";
  const selectedCats = (params.get("cat")?.split(",").filter(Boolean) ?? []) as CategorySlug[];
  const price = params.get("price") as PriceRangeId | null;
  const sort = (params.get("sort") as SortOption) || "featured";
  const flag = params.get("filter"); // "bestseller" | "new"

  const query: ProductQuery = useMemo(() => {
    const range = priceRanges.find((r) => r.id === price);
    return {
      search: search || undefined,
      categories: fixedCategory ? [fixedCategory] : selectedCats,
      minPrice: range?.min,
      maxPrice: range?.max,
      bestSeller: flag === "bestseller" || undefined,
      isNew: flag === "new" || undefined,
      sort,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, params.get("cat"), price, sort, flag, fixedCategory]);

  const { data, loading, error, retry } = useAsync(() => productService.list(query), [JSON.stringify(query)]);

  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
  };

  const toggleCat = (slug: CategorySlug) => {
    const next = selectedCats.includes(slug) ? selectedCats.filter((c) => c !== slug) : [...selectedCats, slug];
    update({ cat: next.join(",") || null });
  };

  const activeChips = [
    search && { key: "q", label: `“${search}”` },
    ...(!fixedCategory ? selectedCats.map((c) => ({ key: `cat:${c}`, label: categories.find((x) => x.slug === c)?.name ?? c })) : []),
    price && { key: "price", label: priceRanges.find((r) => r.id === price)?.label ?? "" },
    flag === "bestseller" && { key: "filter", label: "Best sellers" },
    flag === "new" && { key: "filter", label: "New arrivals" },
  ].filter(Boolean) as { key: string; label: string }[];

  const removeChip = (key: string) => {
    if (key.startsWith("cat:")) toggleCat(key.slice(4) as CategorySlug);
    else update({ [key]: null });
  };

  const clearAll = () => setParams(new URLSearchParams(sort !== "featured" ? { sort } : {}), { replace: true });

  const filters = (
    <FilterPanel
      fixedCategory={fixedCategory}
      selectedCats={selectedCats}
      onToggleCat={toggleCat}
      price={price}
      onPrice={(id) => update({ price: id === price ? null : id })}
      flag={flag}
      onFlag={(f) => update({ filter: f === flag ? null : f })}
    />
  );

  return (
    <div className="container-page py-10 sm:py-14">
      {/* Toolbar */}
      <div className="flex flex-col gap-4 border-b border-line pb-6 md:flex-row md:items-center md:justify-between">
        <SearchBox key={search} initial={search} onSearch={(q) => update({ q: q || null })} />
        <div className="flex w-full items-center gap-3 md:w-auto">
          <Button variant="secondary" className="shrink-0 px-4 lg:hidden" onClick={() => setFiltersOpen(true)}>
            <SlidersHorizontal /> Filters{activeChips.length > 0 && ` (${activeChips.length})`}
          </Button>
          <label htmlFor="sort" className="sr-only">
            Sort products
          </label>
          <Select
            id="sort"
            value={sort}
            onChange={(e) => update({ sort: e.target.value === "featured" ? null : e.target.value })}
            wrapperClassName="min-w-0 flex-1 md:w-56 md:flex-none"
            className="h-11"
          >
            {sortOptions.map((o) => (
              <option key={o.value} value={o.value}>
                Sort: {o.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[220px_minmax(0,1fr)] xl:gap-14">
        <aside className="hidden lg:block" aria-label="Product filters">
          <div className="sticky top-[calc(var(--header-height)+1.5rem)]">{filters}</div>
        </aside>

        <div>
          <div className="mb-6 flex flex-wrap items-center gap-2">
            <p className="mr-2 text-sm text-muted" aria-live="polite">
              {loading ? "Loading…" : pluralize(data?.length ?? 0, "product")}
            </p>
            {activeChips.map((chip) => (
              <button
                key={chip.key + chip.label}
                type="button"
                onClick={() => removeChip(chip.key)}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-ivory px-3 py-1 text-xs transition hover:border-cocoa"
                aria-label={`Remove filter ${chip.label}`}
              >
                {chip.label} <X className="size-3" aria-hidden />
              </button>
            ))}
            {activeChips.length > 1 && (
              <button type="button" onClick={clearAll} className="text-xs text-cocoa underline-offset-4 hover:underline">
                Clear all
              </button>
            )}
          </div>

          {loading ? (
            <ProductGridSkeleton count={6} className="lg:grid-cols-3" />
          ) : error ? (
            <EmptyState
              icon={<PackageSearch />}
              title="Something went wrong"
              description="We couldn't load the products. Please try again."
              action={<Button onClick={retry}>Try again</Button>}
            />
          ) : data && data.length > 0 ? (
            <ProductGrid products={data} className="lg:grid-cols-3" />
          ) : (
            <EmptyState
              icon={<PackageSearch />}
              title="No products found"
              description="Try removing a filter or searching for something else. Can't find what you're looking for? We can make it for you."
              action={
                <div className="flex flex-col gap-3 sm:flex-row">
                  {activeChips.length > 0 && (
                    <Button variant="secondary" onClick={clearAll}>
                      Clear filters
                    </Button>
                  )}
                  <Button asChild>
                    <Link to="/custom-orders">Request a custom piece</Link>
                  </Button>
                </div>
              }
            />
          )}
        </div>
      </div>

      {/* Mobile filters drawer */}
      <Dialog open={filtersOpen} onOpenChange={setFiltersOpen}>
        <SheetContent side="right">
          <div className="border-b border-line px-6 py-5">
            <DialogTitle className="font-serif text-xl">Filters</DialogTitle>
            <DialogDescription className="sr-only">Filter the product list</DialogDescription>
          </div>
          <div className="flex-1 overflow-y-auto px-6 py-6">{filters}</div>
          <div className="flex gap-3 border-t border-line p-4">
            <Button variant="secondary" className="flex-1" onClick={clearAll}>
              Clear
            </Button>
            <Button className="flex-1" onClick={() => setFiltersOpen(false)}>
              Show {data?.length ?? 0} results
            </Button>
          </div>
        </SheetContent>
      </Dialog>
    </div>
  );
}

function SearchBox({ initial, onSearch }: { initial: string; onSearch: (q: string) => void }) {
  const [value, setValue] = useState(initial);
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        onSearch(value.trim());
      }}
      className="relative w-full md:max-w-sm"
    >
      <label htmlFor="shop-search" className="sr-only">
        Search products
      </label>
      <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" aria-hidden />
      <input
        id="shop-search"
        type="search"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          if (e.target.value === "") onSearch("");
        }}
        placeholder="Search the collection…"
        className="h-11 w-full rounded-full border border-line bg-ivory pr-24 pl-10 text-sm outline-none focus:border-cocoa"
      />
      <button
        type="submit"
        className="absolute top-1 right-1 bottom-1 rounded-full bg-cocoa px-4 text-xs font-medium tracking-wide text-ivory transition hover:bg-cocoa-dark"
      >
        Search
      </button>
    </form>
  );
}

function FilterPanel({
  fixedCategory,
  selectedCats,
  onToggleCat,
  price,
  onPrice,
  flag,
  onFlag,
}: {
  fixedCategory?: CategorySlug;
  selectedCats: CategorySlug[];
  onToggleCat: (slug: CategorySlug) => void;
  price: PriceRangeId | null;
  onPrice: (id: PriceRangeId) => void;
  flag: string | null;
  onFlag: (f: "bestseller" | "new") => void;
}) {
  return (
    <div className="space-y-9">
      <FilterGroup title="Collections">
        {(
          [
            ["bestseller", "Best sellers"],
            ["new", "New arrivals"],
          ] as const
        ).map(([value, label]) => (
          <CheckRow key={value} label={label} checked={flag === value} onChange={() => onFlag(value)} type="radio" name="flag" />
        ))}
      </FilterGroup>

      <FilterGroup title="Category">
        {fixedCategory ? (
          <div className="space-y-1.5">
            {categories.map((c) => (
              <Link
                key={c.slug}
                to={`/category/${c.slug}`}
                aria-current={c.slug === fixedCategory ? "page" : undefined}
                className={cn(
                  "block py-1 text-sm transition-colors hover:text-cocoa",
                  c.slug === fixedCategory ? "font-medium text-cocoa" : "text-muted",
                )}
              >
                {c.displayName}
              </Link>
            ))}
            <Link to="/shop" className="block pt-2 text-xs tracking-wide text-cocoa underline-offset-4 hover:underline">
              View all products
            </Link>
          </div>
        ) : (
          categories.map((c) => (
            <CheckRow key={c.slug} label={c.name} checked={selectedCats.includes(c.slug)} onChange={() => onToggleCat(c.slug)} />
          ))
        )}
      </FilterGroup>

      <FilterGroup title="Price">
        {priceRanges.map((r) => (
          <CheckRow key={r.id} label={r.label} checked={price === r.id} onChange={() => onPrice(r.id)} type="radio" name="price" />
        ))}
      </FilterGroup>
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-3 text-[0.72rem] font-medium tracking-[0.18em] text-ink uppercase">{title}</legend>
      <div className="space-y-1">{children}</div>
    </fieldset>
  );
}

/* Radios here are "toggleable" (click again to clear), so they are rendered as checkboxes semantically. */
function CheckRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
  type?: "checkbox" | "radio";
  name?: string;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3 py-1.5 text-sm text-ink">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="peer sr-only"
      />
      <span
        className={cn(
          "grid size-[1.05rem] place-items-center rounded-[5px] border transition peer-focus-visible:ring-2 peer-focus-visible:ring-cocoa/40",
          checked ? "border-cocoa bg-cocoa" : "border-muted/50 bg-ivory",
        )}
        aria-hidden
      >
        {checked && (
          <svg viewBox="0 0 12 12" className="size-2.5 text-ivory" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M2.5 6.2 5 8.5l4.5-5" />
          </svg>
        )}
      </span>
      <span className={checked ? "text-cocoa" : undefined}>{label}</span>
    </label>
  );
}
