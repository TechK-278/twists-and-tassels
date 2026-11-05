import { Suspense, useCallback, useEffect, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { Toaster, toast } from "sonner";
import { ExternalLink, Eye, EyeOff, Inbox, LogOut, Mail, Package, Palette, RefreshCw, Settings, ShoppingBag, Sparkles, Users } from "lucide-react";
import { adminService, type AdminData, type SubmissionType } from "@/services/adminService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form-controls";
import { Seo } from "@/components/shared/Primitives";
import { cn } from "@/utils/cn";
import type { AdminContext } from "./shared";

type State = { kind: "checking" } | { kind: "login" } | { kind: "ready"; data: AdminData } | { kind: "error"; message: string };

export default function AdminApp() {
  const [state, setState] = useState<State>({ kind: "checking" });

  const reload = useCallback(async () => {
    try {
      setState({ kind: "ready", data: await adminService.data() });
    } catch (e) {
      const status = (e as { status?: number }).status;
      setState(status === 401 ? { kind: "login" } : { kind: "error", message: e instanceof Error ? e.message : "Could not load data" });
    }
  }, []);

  useEffect(() => {
    adminService
      .session()
      .then((s) => (s.admin ? reload() : setState({ kind: "login" })))
      .catch(() => setState({ kind: "error", message: "Can't reach the server." }));
  }, [reload]);

  const toaster = <Toaster position="bottom-right" toastOptions={{ classNames: { toast: "!rounded-2xl !border-line !bg-ivory !text-ink !font-sans" } }} />;

  if (state.kind === "checking")
    return (
      <div className="grid min-h-dvh place-items-center bg-cream" role="status" aria-label="Loading">
        <div className="size-9 animate-spin rounded-full border-2 border-blush border-t-cocoa" />
      </div>
    );
  if (state.kind === "login") return <Login onDone={reload} toaster={toaster} />;
  if (state.kind === "error")
    return (
      <div className="grid min-h-dvh place-items-center bg-cream px-4 text-center">
        <div>
          <p className="font-medium">Something went wrong</p>
          <p className="mt-1 text-sm text-muted">{state.message}</p>
          <Button className="mt-6" onClick={reload}>
            <RefreshCw /> Try again
          </Button>
        </div>
      </div>
    );

  const { data } = state;
  const newOf = (t: SubmissionType) => data.submissions.filter((s) => s.type === t && s.status === "new").length;
  const nav = [
    { to: "/admin", label: "Orders", icon: ShoppingBag, badge: data.orders.filter((o) => o.status === "new").length, end: true },
    { to: "/admin/products", label: "Products", icon: Package, badge: 0 },
    { to: "/admin/workshops", label: "Workshops", icon: Palette, badge: 0 },
    { to: "/admin/inbox/custom-order", label: "Custom requests", icon: Sparkles, badge: newOf("custom-order") },
    { to: "/admin/inbox/workshop", label: "Workshop sign-ups", icon: Users, badge: newOf("workshop") },
    { to: "/admin/inbox/contact", label: "Messages", icon: Inbox, badge: newOf("contact") },
    { to: "/admin/inbox/newsletter", label: "Subscribers", icon: Mail, badge: 0 },
    { to: "/admin/settings", label: "Store settings", icon: Settings, badge: 0 },
  ];

  const signOut = async () => {
    try {
      await adminService.logout();
      setState({ kind: "login" });
    } catch {
      toast.error("Couldn't sign out. Check your connection and try again."); // stay on screen: the session is still active
    }
  };

  const ctx: AdminContext = { data, reload };

  return (
    <div className="min-h-dvh bg-cream lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <Seo title="Admin" />
      <meta name="robots" content="noindex, nofollow" />
      <aside className="border-b border-line bg-ivory lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between px-5 py-4 lg:py-6">
          <Link to="/admin" className="leading-none">
            <span className="font-serif text-lg">
              Twists <span className="font-accent text-cocoa italic">&amp;</span> Tassels
            </span>
            <span className="mt-1 block text-[0.65rem] tracking-[0.2em] text-muted uppercase">Admin</span>
          </Link>
          <button type="button" onClick={signOut} className="grid size-10 place-items-center rounded-full text-muted hover:bg-blush-soft hover:text-ink lg:hidden" aria-label="Sign out">
            <LogOut className="size-4" />
          </button>
        </div>
        <nav aria-label="Admin" className="overflow-x-auto px-3 pb-3 lg:flex-1 lg:overflow-y-auto">
          <ul className="flex gap-1 lg:flex-col">
            {nav.map(({ to, label, icon: Icon, badge, end }) => (
              <li key={to} className="shrink-0">
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm whitespace-nowrap transition-colors",
                      isActive ? "bg-cocoa text-ivory" : "text-ink hover:bg-blush-soft",
                    )
                  }
                >
                  <Icon className="size-4 shrink-0" aria-hidden />
                  <span className="flex-1">{label}</span>
                  {badge > 0 && (
                    <span className="min-w-5 rounded-full bg-blush px-1.5 text-center text-xs font-medium text-ink tabular-nums" aria-label={`${badge} new`}>
                      {badge}
                    </span>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hidden space-y-1 border-t border-line p-3 lg:block">
          <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted hover:bg-blush-soft hover:text-ink">
            <ExternalLink className="size-4" aria-hidden /> View shop
          </a>
          <button type="button" onClick={signOut} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted hover:bg-blush-soft hover:text-ink">
            <LogOut className="size-4" aria-hidden /> Sign out
          </button>
        </div>
      </aside>
      <main className="min-w-0 px-4 py-6 sm:px-8 lg:py-10">
        {data.weakPassword && (
          <div role="alert" className="mb-6 rounded-2xl border border-danger/30 bg-blush-soft px-4 py-3 text-sm">
            <p className="font-medium text-danger">Your admin password is too short to be safe.</p>
            <p className="mt-1 text-ink">
              Use at least 12 characters (a few words work well). Change it in Vercel → twists-and-tassels → Settings → Environment Variables →
              ADMIN_PASSWORD, then redeploy. Everyone will be signed out.
            </p>
          </div>
        )}
        <Suspense fallback={<div className="h-40 animate-shimmer rounded-2xl bg-blush-soft" />}>
          <Outlet context={ctx} />
        </Suspense>
      </main>
      {toaster}
    </div>
  );
}

function Login({ onDone, toaster }: { onDone: () => Promise<void>; toaster: React.ReactNode }) {
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(undefined);
    try {
      await adminService.login(password);
      await onDone();
      toast.success("Welcome back!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-dvh place-items-center bg-cream px-4">
      <Seo title="Admin sign in" />
      <meta name="robots" content="noindex, nofollow" />
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl border border-line bg-ivory p-8 shadow-[0_24px_60px_-40px_rgba(69,53,47,0.5)]">
        <p className="font-serif text-2xl">
          Twists <span className="font-accent text-cocoa italic">&amp;</span> Tassels
        </p>
        <h1 className="mt-6 font-sans text-lg font-semibold">Sign in to the admin panel</h1>
        <label htmlFor="admin-password" className="mt-6 mb-1.5 block text-sm font-medium">
          Password
        </label>
        <div className="relative">
          <Input
            id="admin-password"
            type={show ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={!!error || undefined}
            aria-describedby={error ? "admin-password-error" : undefined}
            required
            autoFocus
            className="pr-12"
          />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            className="absolute top-1/2 right-1.5 grid size-9 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-blush-soft"
            aria-label={show ? "Hide password" : "Show password"}
          >
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
        {error && (
          <p id="admin-password-error" role="alert" className="mt-2 text-sm text-danger">
            {error}
          </p>
        )}
        <Button type="submit" className="mt-6 w-full" loading={loading} disabled={!password}>
          Sign in
        </Button>
      </form>
      {toaster}
    </main>
  );
}
