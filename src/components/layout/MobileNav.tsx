import { useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Heart } from "lucide-react";
import { categories } from "@/data/categories";
import { site } from "@/data/site";
import { useUIStore } from "@/store/uiStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { Dialog, DialogDescription, DialogTitle, SheetContent } from "@/components/ui/dialog";
import { InstagramIcon } from "@/components/shared/Primitives";
import { cn } from "@/utils/cn";
import { Logo } from "./Logo";
import { mainNav } from "./navigation";

export function MobileNav() {
  const open = useUIStore((s) => s.mobileNavOpen);
  const setOpen = useUIStore((s) => s.setMobileNavOpen);
  const wishCount = useWishlistStore((s) => s.ids.length);
  const { pathname } = useLocation();
  const close = () => setOpen(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname, setOpen]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <SheetContent side="left" aria-describedby={undefined}>
        <div className="border-b border-line px-6 py-5">
          <Logo onClick={close} />
          <DialogTitle className="sr-only">Menu</DialogTitle>
          <DialogDescription className="sr-only">Site navigation</DialogDescription>
        </div>
        <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-6 py-4">
          <ul>
            {mainNav
              .filter((i) => i.label !== "Categories")
              .map((item, i) => (
                <li key={item.to} className="animate-[fade-up_.4s_ease-out_both]" style={{ animationDelay: `${80 + i * 45}ms` }}>
                  <NavLink
                    to={item.to}
                    end={item.to === "/"}
                    className={({ isActive }) =>
                      cn("block border-b border-line/70 py-3.5 font-serif text-lg", isActive ? "text-cocoa" : "text-ink")
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            <li>
              <Link to="/wishlist" className="flex items-center justify-between border-b border-line/70 py-3.5 font-serif text-lg">
                Wishlist
                <span className="flex items-center gap-1.5 font-sans text-sm text-muted">
                  <Heart className="size-4" aria-hidden /> {wishCount}
                </span>
              </Link>
            </li>
          </ul>
          <p className="mt-8 mb-3 text-[0.7rem] tracking-[0.18em] text-muted uppercase">Shop by category</p>
          <ul className="grid grid-cols-2 gap-2">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link to={`/category/${c.slug}`} className="flex items-center gap-2.5 rounded-xl bg-cream p-2 text-sm">
                  <img src={c.image} alt="" className="size-9 rounded-lg object-cover" loading="lazy" />
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="border-t border-line px-6 py-4">
          <a href={site.instagram.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-cocoa">
            <InstagramIcon className="size-4" /> {site.instagram.handle}
          </a>
        </div>
      </SheetContent>
    </Dialog>
  );
}
