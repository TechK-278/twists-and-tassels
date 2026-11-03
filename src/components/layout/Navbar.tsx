import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { DropdownMenu } from "radix-ui";
import { ChevronDown, Heart, Menu, Search, ShoppingBag } from "lucide-react";
import { categories } from "@/data/categories";
import { useCartStore, selectCartCount } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { useUIStore } from "@/store/uiStore";
import { cn } from "@/utils/cn";
import { Logo } from "./Logo";
import { mainNav } from "./navigation";

const linkCls = ({ isActive }: { isActive: boolean }) =>
  cn(
    "relative py-2 text-[0.85rem] tracking-wide transition-colors hover:text-cocoa",
    "after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-cocoa after:transition-transform after:duration-300",
    isActive ? "text-cocoa after:scale-x-100" : "text-ink after:scale-x-0 hover:after:scale-x-100",
  );

export function Navbar() {
  const cartCount = useCartStore(selectCartCount);
  const wishCount = useWishlistStore((s) => s.ids.length);
  const setSearchOpen = useUIStore((s) => s.setSearchOpen);
  const setMobileNavOpen = useUIStore((s) => s.setMobileNavOpen);
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-[background-color,box-shadow,border-color] duration-300",
        scrolled ? "border-line bg-ivory/95 shadow-[0_6px_24px_-18px_rgba(69,53,47,0.4)] backdrop-blur" : "border-transparent bg-cream",
      )}
    >
      <div className="container-page flex h-[var(--header-height)] items-center justify-between gap-4">
        <div className="flex items-center gap-2 lg:hidden">
          <IconButton label="Open menu" onClick={() => setMobileNavOpen(true)}>
            <Menu />
          </IconButton>
        </div>

        <Logo className="min-[400px]:max-lg:absolute min-[400px]:max-lg:left-1/2 min-[400px]:max-lg:-translate-x-1/2" />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-7 xl:gap-8">
            {mainNav.map((item) =>
              item.label === "Categories" ? (
                <li key={item.label}>
                  <CategoriesMenu active={pathname.startsWith("/category")} />
                </li>
              ) : (
                <li key={item.label}>
                  <NavLink to={item.to} end={item.to === "/"} className={linkCls}>
                    {item.label}
                  </NavLink>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="flex items-center gap-0.5 sm:gap-1">
          <IconButton label="Search products" onClick={() => setSearchOpen(true)}>
            <Search />
          </IconButton>
          <IconButton label={`Wishlist, ${wishCount} items`} to="/wishlist" count={wishCount} className="max-sm:hidden">
            <Heart />
          </IconButton>
          <IconButton label={`Shopping bag, ${cartCount} items`} to="/cart" count={cartCount}>
            <ShoppingBag />
          </IconButton>
        </div>
      </div>
    </header>
  );
}

function CategoriesMenu({ active }: { active: boolean }) {
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger className={cn(linkCls({ isActive: active }), "inline-flex items-center gap-1 outline-none data-[state=open]:text-cocoa")}>
        Categories <ChevronDown className="size-3.5" aria-hidden />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="center"
          sideOffset={14}
          className="z-50 grid w-[30rem] grid-cols-2 gap-1 rounded-2xl border border-line bg-ivory p-3 shadow-[0_18px_40px_-20px_rgba(69,53,47,0.35)] animate-[fade-in_.18s_ease-out]"
        >
          {categories.map((c) => (
            <DropdownMenu.Item key={c.slug} asChild>
              <Link
                to={`/category/${c.slug}`}
                className="flex items-center gap-3 rounded-xl p-2 outline-none transition-colors hover:bg-blush-soft focus:bg-blush-soft"
              >
                <img src={c.image} alt="" className="size-12 rounded-lg object-cover" loading="lazy" />
                <span>
                  <span className="block font-serif text-[0.95rem] text-ink">{c.displayName}</span>
                  <span className="block text-xs text-muted">{c.tagline}</span>
                </span>
              </Link>
            </DropdownMenu.Item>
          ))}
          <DropdownMenu.Item asChild>
            <Link
              to="/shop"
              className="col-span-2 mt-1 border-t border-line pt-3 pb-1 text-center text-xs tracking-[0.14em] text-cocoa uppercase outline-none hover:underline focus:underline"
            >
              Shop all products
            </Link>
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

function IconButton({
  label,
  children,
  onClick,
  to,
  count,
  className,
}: {
  label: string;
  children: React.ReactNode;
  onClick?: () => void;
  to?: string;
  count?: number;
  className?: string;
}) {
  const cls = cn(
    "relative grid size-10 place-items-center rounded-full text-ink transition-colors hover:bg-blush-soft hover:text-cocoa [&_svg]:size-[1.15rem]",
    className,
  );
  const badge =
    count && count > 0 ? (
      <span key={count} className="absolute top-1 right-0.5 grid min-w-4 animate-[bump_.45s_ease-out] place-items-center rounded-full bg-cocoa px-1 text-[0.6rem] leading-4 font-medium text-ivory">
        {count > 99 ? "99+" : count}
      </span>
    ) : null;
  return to ? (
    <Link to={to} aria-label={label} className={cls}>
      {children}
      {badge}
    </Link>
  ) : (
    <button type="button" onClick={onClick} aria-label={label} className={cls}>
      {children}
      {badge}
    </button>
  );
}
