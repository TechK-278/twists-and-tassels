import { Link } from "react-router-dom";
import { Mail, MapPin, Phone } from "lucide-react";
import { categories } from "@/data/categories";
import { site, whatsappLink } from "@/data/site";
import { InstagramIcon, WhatsAppIcon } from "@/components/shared/Primitives";
import { supportLinks } from "./navigation";

const quickLinks = [
  { label: "Shop All", to: "/shop" },
  { label: "Custom Orders", to: "/custom-orders" },
  { label: "Workshops", to: "/workshops" },
  { label: "About Us", to: "/about" },
  { label: "Contact", to: "/contact" },
  { label: "Wishlist", to: "/wishlist" },
];

export function Footer() {
  const { email, phone } = site.contact;
  const wa = whatsappLink("Hi Twists & Tassels!");
  return (
    <footer className="border-t border-line bg-ivory">
      <div className="container-page grid grid-cols-1 gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-10">
        <div>
          <p className="font-serif text-2xl">
            Twists <span className="font-accent italic text-cocoa">&amp;</span> Tassels
          </p>
          <p className="mt-1 text-[0.65rem] tracking-[0.3em] text-muted uppercase">{site.brandIdentity}</p>
          <p className="mt-5 max-w-xs font-accent text-xl italic text-cocoa">“{site.tagline}”</p>
          <p className="mt-3 max-w-xs text-sm text-muted">
            Handmade crochet flowers, bouquets, idols, bags and personalised gifts — crafted slowly, with love.
          </p>
          <a
            href={site.instagram.url}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-2 py-2 text-sm text-cocoa transition hover:text-cocoa-dark"
          >
            <InstagramIcon className="size-4" /> {site.instagram.handle}
          </a>
        </div>

        <FooterColumn title="Quick links" links={quickLinks} />
        <FooterColumn title="Shop" links={categories.map((c) => ({ label: c.displayName, to: `/category/${c.slug}` }))} />
        <FooterColumn title="Customer care" links={supportLinks} />

        <div>
          <h2 className="mb-4 font-sans text-[0.72rem] font-medium tracking-[0.18em] text-ink uppercase">Get in touch</h2>
          <ul className="space-y-1 text-sm text-muted">
            <li className="flex items-center gap-2.5 py-1.5">
              <InstagramIcon className="size-4 shrink-0 text-cocoa" />
              <a href={site.instagram.url} target="_blank" rel="noreferrer" className="hover:text-cocoa">
                DM us on Instagram
              </a>
            </li>
            {email && (
              <li className="flex items-center gap-2.5 py-1.5">
                <Mail className="size-4 shrink-0 text-cocoa" aria-hidden />
                <a href={`mailto:${email}`} className="hover:text-cocoa">
                  {email}
                </a>
              </li>
            )}
            {phone && (
              <li className="flex items-center gap-2.5 py-1.5">
                <Phone className="size-4 shrink-0 text-cocoa" aria-hidden />
                <a href={`tel:${phone.replace(/\s/g, "")}`} className="hover:text-cocoa">
                  {phone}
                </a>
              </li>
            )}
            {wa && (
              <li className="flex items-center gap-2.5 py-1.5">
                <WhatsAppIcon className="size-4 shrink-0 text-cocoa" />
                <a href={wa} target="_blank" rel="noreferrer" className="hover:text-cocoa">
                  Chat on WhatsApp
                </a>
              </li>
            )}
            {site.contact.location && (
              <li className="flex items-center gap-2.5 py-1.5">
                <MapPin className="size-4 shrink-0 text-cocoa" aria-hidden />
                {site.contact.location}
              </li>
            )}
          </ul>
          <Link to="/contact" className="mt-3 inline-block py-2 text-sm text-cocoa underline-offset-4 hover:underline">
            Send us a message →
          </Link>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-muted sm:flex-row">
          <p>
            © {new Date().getFullYear()} {site.brandName} · {site.brandIdentity}. All rights reserved.
          </p>
          <p>Handmade in India with love</p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: { label: string; to: string }[] }) {
  return (
    <div>
      <h2 className="mb-4 font-sans text-[0.72rem] font-medium tracking-[0.18em] text-ink uppercase">{title}</h2>
      <ul className="space-y-0.5 text-sm lg:space-y-1">
        {links.map((l) => (
          <li key={l.to}>
            <Link to={l.to} className="inline-block py-2 text-muted transition-colors hover:text-cocoa lg:py-1">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
