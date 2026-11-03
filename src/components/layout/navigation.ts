export interface NavLinkItem {
  label: string;
  to: string;
}

export const mainNav: NavLinkItem[] = [
  { label: "Home", to: "/" },
  { label: "Shop", to: "/shop" },
  { label: "Categories", to: "/category/flowers" },
  { label: "Custom Orders", to: "/custom-orders" },
  { label: "Workshops", to: "/workshops" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

export const supportLinks: NavLinkItem[] = [
  { label: "FAQ", to: "/faq" },
  { label: "Shipping Policy", to: "/shipping-policy" },
  { label: "Return Policy", to: "/return-policy" },
  { label: "Privacy Policy", to: "/privacy-policy" },
  { label: "Terms & Conditions", to: "/terms" },
];
