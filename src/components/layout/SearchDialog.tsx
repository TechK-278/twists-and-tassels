import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Search } from "lucide-react";
import { useUIStore } from "@/store/uiStore";
import { productService } from "@/services/productService";
import { categories } from "@/data/categories";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ProductImage } from "@/components/shared/ProductImage";
import { formatPrice } from "@/utils/format";

const suggestions = ["Rose", "Bouquet", "Ganesha", "Keychain", "Tulip", "Handbag"];

export function SearchDialog() {
  const open = useUIStore((s) => s.searchOpen);
  const setOpen = useUIStore((s) => s.setSearchOpen);
  const navigate = useNavigate();
  const [term, setTerm] = useState("");
  const results = useMemo(() => productService.searchSync(term), [term]);

  const go = (to: string) => {
    setOpen(false);
    setTerm("");
    navigate(to);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (term.trim()) go(`/shop?q=${encodeURIComponent(term.trim())}`);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="top-[12%] max-w-2xl translate-y-0" hideClose>
        <DialogTitle className="sr-only">Search products</DialogTitle>
        <DialogDescription className="sr-only">Type to search the Twists &amp; Tassels collection</DialogDescription>
        <form onSubmit={submit} role="search" className="flex items-center gap-3 border-b border-line px-5">
          <Search className="size-5 text-muted" aria-hidden />
          <input
            autoFocus
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search flowers, bouquets, gifts…"
            aria-label="Search products"
            className="h-16 flex-1 bg-transparent text-base outline-none placeholder:text-muted/70"
          />
          <kbd className="hidden rounded-md border border-line px-1.5 py-0.5 text-[0.65rem] text-muted sm:block">ESC</kbd>
        </form>

        <div className="max-h-[60dvh] overflow-y-auto p-5">
          {!term.trim() ? (
            <>
              <p className="mb-3 text-[0.7rem] tracking-[0.16em] text-muted uppercase">Popular searches</p>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setTerm(s)}
                    className="rounded-full border border-line px-3.5 py-1.5 text-sm transition hover:border-cocoa hover:text-cocoa"
                  >
                    {s}
                  </button>
                ))}
              </div>
              <p className="mt-6 mb-3 text-[0.7rem] tracking-[0.16em] text-muted uppercase">Categories</p>
              <div className="grid grid-cols-2 gap-1 sm:grid-cols-4">
                {categories.map((c) => (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => go(`/category/${c.slug}`)}
                    className="rounded-lg px-2 py-2 text-left text-sm transition hover:bg-blush-soft"
                  >
                    {c.displayName}
                  </button>
                ))}
              </div>
            </>
          ) : results.length === 0 ? (
            <p className="py-8 text-center text-muted">
              No products match “{term}”. Try another word, or{" "}
              <button type="button" className="text-cocoa underline" onClick={() => go("/custom-orders")}>
                request a custom piece
              </button>
              .
            </p>
          ) : (
            <>
              <ul className="divide-y divide-line" aria-label="Search results">
                {results.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => go(`/product/${p.slug}`)}
                      className="flex w-full items-center gap-4 py-3 text-left transition hover:bg-cream"
                    >
                      <ProductImage src={p.images[0]} alt={p.name} className="size-14 shrink-0 rounded-lg" />
                      <span className="flex-1">
                        <span className="block font-serif">{p.name}</span>
                        <span className="text-sm text-muted">{formatPrice(p.price)}</span>
                      </span>
                      <ArrowRight className="size-4 text-muted" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => go(`/shop?q=${encodeURIComponent(term.trim())}`)}
                className="mt-4 w-full rounded-full border border-cocoa py-3 text-sm text-cocoa transition hover:bg-cocoa hover:text-ivory"
              >
                See all results for “{term.trim()}”
              </button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
