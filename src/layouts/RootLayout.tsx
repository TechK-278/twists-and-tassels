import { useEffect } from "react";
import { useLocation, useOutlet } from "react-router-dom";
import { MotionConfig, motion } from "framer-motion";
import { Toaster } from "sonner";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";
import { SearchDialog } from "@/components/layout/SearchDialog";
import { QuickViewDialog } from "@/components/product/QuickViewDialog";

export function RootLayout() {
  const location = useLocation();
  const outlet = useOutlet();

  // Scroll to top on page change (but not on query-string changes like filters).
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [location.pathname]);

  return (
    <MotionConfig reducedMotion="user">
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only z-[60] bg-cocoa px-4 py-2 text-ivory focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <AnnouncementBar />
      <Navbar />
      <main id="main" className="flex-1" tabIndex={-1}>
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          {outlet}
        </motion.div>
      </main>
      <Footer />

      <MobileNav />
      <SearchDialog />
      <QuickViewDialog />
      <Toaster
        position="bottom-right"
        toastOptions={{
          classNames: {
            toast: "!rounded-2xl !border-line !bg-ivory !text-ink !font-sans !shadow-[0_16px_40px_-20px_rgba(69,53,47,0.4)]",
            description: "!text-muted",
            actionButton: "!bg-cocoa !text-ivory !rounded-full",
          },
        }}
      />
    </div>
    </MotionConfig>
  );
}
