"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import Icon from "./Icon";
import { ToastProvider, LoadingBlock, ErrorState } from "./ui";
import { useApi } from "@/lib/api";
import type { Me } from "@/lib/types";

const TABS = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/plan", label: "My Plan", icon: "plan" },
  { href: "/recipes", label: "Recipes", icon: "recipes" },
  { href: "/products", label: "Food & Products", short: "Products", icon: "products" },
  { href: "/progress", label: "Progress", icon: "progress" },
];
const MORE = [
  { href: "/grocery", label: "Grocery & pantry", icon: "cart" },
  { href: "/nutrients", label: "Nutrient guide", icon: "shield" },
  { href: "/profile", label: "Profile & data", icon: "user" },
];

type MeCtx = { me: Me | undefined; reload: () => Promise<void> };
// reload() resolves after /me is fetched again (also clears a 401 after sign-in).
const Ctx = createContext<MeCtx>({ me: undefined, reload: async () => {} });
export const useMe = () => useContext(Ctx);

function isActive(path: string, href: string) {
  return href === "/" ? path === "/" : path === href || path.startsWith(href + "/");
}

function useOnline() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const up = () => setOnline(true), down = () => setOnline(false);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOnline(navigator.onLine);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => { window.removeEventListener("online", up); window.removeEventListener("offline", down); };
  }, []);
  return online;
}

export default function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const online = useOnline();
  const { data: me, error, reload } = useApi<Me>("/me");
  const bare = path.startsWith("/onboarding") || path.startsWith("/signin");
  const needsSignIn = error?.status === 401;

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (needsSignIn && !path.startsWith("/signin")) router.replace("/signin");
    else if (me && !me.profile && !bare && path !== "/profile") router.replace("/onboarding");
  }, [me, needsSignIn, bare, path, router]);

  const offline = !online && <div className="offline" role="status"><Icon name="wifi" size={16} /> You&apos;re offline. Showing what was last loaded; logging needs a connection.</div>;

  let content: ReactNode = children;
  if (bare) content = children;
  else if (needsSignIn) content = <div style={{ padding: 24 }}><LoadingBlock /></div>;
  else if (!me && error) content = <div style={{ padding: 24 }}><ErrorState error={error} onRetry={reload} /></div>;
  else if (!me || (!me.profile && !bare)) content = <div style={{ padding: 24 }}><LoadingBlock /></div>;

  return (
    <Ctx.Provider value={{ me, reload }}>
      <ToastProvider>
        {bare ? (<>{offline}{content}</>) : (
          <div className="shell">
            <nav className="side" aria-label="Main">
              <Link href="/" className="brand"><img src="/icon.svg" alt="" /> PlantPath</Link>
              {TABS.map((t) => (
                <Link key={t.href} href={t.href} className="nav" aria-current={isActive(path, t.href) ? "page" : undefined}><Icon name={t.icon} /> {t.label}</Link>
              ))}
              <div className="sep" />
              {MORE.map((t) => (
                <Link key={t.href} href={t.href} className="nav" aria-current={isActive(path, t.href) ? "page" : undefined}><Icon name={t.icon} /> {t.label}</Link>
              ))}
              <p className="foot tiny muted">Educational nutrition information, not medical advice.</p>
            </nav>
            <div>
              <header className="topbar">
                <Link href="/" className="brand"><img src="/icon.svg" alt="" /> PlantPath</Link>
                <div className="row" style={{ gap: 8 }}>
                  <Link href="/grocery" className="iconbtn" aria-label="Grocery list"><Icon name="cart" /></Link>
                  <Link href="/nutrients" className="iconbtn" aria-label="Nutrient guide"><Icon name="shield" /></Link>
                  <Link href="/profile" className="iconbtn" aria-label="Profile and data"><Icon name="user" /></Link>
                </div>
              </header>
              {offline}
              <main className="main" id="main">{content}</main>
            </div>
            <nav className="tabbar" aria-label="Main">
              {TABS.map((t) => (
                <Link key={t.href} href={t.href} className="tab" aria-current={isActive(path, t.href) ? "page" : undefined}>
                  <Icon name={t.icon} /> {t.short ?? t.label}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </ToastProvider>
    </Ctx.Provider>
  );
}
