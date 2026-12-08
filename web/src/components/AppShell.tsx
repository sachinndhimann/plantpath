"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import Icon from "./Icon";
import { ToastProvider, LoadingBlock, ErrorState } from "./ui";
import { isGuest, useApi } from "@/lib/api";
import { useLang, useT } from "@/lib/i18n";
import type { Me } from "@/lib/types";

const TABS = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/plan", label: "My Plan", icon: "plan" },
  { href: "/recipes", label: "Recipes", icon: "recipes" },
  { href: "/products", label: "Food & Products", short: "Products", icon: "products" },
  { href: "/progress", label: "Progress", icon: "progress" },
];
const MORE = [
  { href: "/community", label: "Community", icon: "chat" },
  { href: "/grocery", label: "Grocery & pantry", icon: "cart" },
  { href: "/cook", label: "What to cook now", icon: "pot" },
  { href: "/make", label: "Make it yourself", icon: "pot" },
  { href: "/nutrients", label: "Nutrient guide", icon: "shield" },
  { href: "/mens-health", label: "Men's health", icon: "heart" },
  { href: "/myths", label: "Myths & FAQ", icon: "chat" },
  { href: "/why-vegan", label: "Why plant-based?", icon: "sprout" },
  { href: "/profile", label: "Profile & data", icon: "user" },
  { href: "/pricing", label: "PlantPath Pro", icon: "sprout" },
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

function Avatar({ me }: { me: Me | undefined }) {
  const tr = useT();
  const name = me?.account?.name || me?.profile?.name || "";
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
  return (
    <Link href="/profile" className="avatar" aria-label={tr("Profile and data")} title={tr("Profile and data")}>
      {me?.account?.picture
        ? <img src={me.account.picture} alt="" referrerPolicy="no-referrer" />
        : initials || <Icon name="user" size={20} />}
    </Link>
  );
}

export default function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const online = useOnline();
  const tr = useT();
  const [lang] = useLang();
  useEffect(() => {
    const names: [string, string][] = [["/plan", "My Plan"], ["/recipes", "Recipes"], ["/products", "Food & Products"], ["/progress", "Progress"],
      ["/grocery", "Grocery & pantry"], ["/cook", "What to cook now"], ["/make", "Make it yourself"], ["/profile", "Profile & data"],
      ["/pricing", "PlantPath Pro"], ["/privacy", "Privacy notice"], ["/nutrients", "Nutrient guide"], ["/mens-health", "Men's health"], ["/myths", "Myths & FAQ"], ["/community/new", "Share a dish"], ["/community", "Community"], ["/why-vegan", "Why plant-based?"], ["/credits", "Photo credits"], ["/onboarding", "Set up"], ["/signin", "Sign in"]];
    const hit = names.find(([p]) => path.startsWith(p));
    document.title = hit ? `${hit[1]} · PlantPath` : "PlantPath";
  }, [path]);
  useEffect(() => { document.documentElement.lang = lang === "en" ? "en-IN" : lang; }, [lang]);
  const { data: me, error, reload } = useApi<Me>("/me");
  // /why-vegan is a public, standalone page: no app chrome, no sign-in or onboarding redirects.
  const open = path.startsWith("/why-vegan");
  const bare = open || path.startsWith("/onboarding") || path.startsWith("/signin") || path.startsWith("/privacy");
  const needsSignIn = error?.status === 401;

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onLost = () => { if (!isGuest() && !/^\/(signin|privacy|why-vegan)/.test(window.location.pathname)) router.replace("/signin"); };
    window.addEventListener("plantpath:unauthorized", onLost);
    return () => window.removeEventListener("plantpath:unauthorized", onLost);
  }, [router]);

  useEffect(() => {
    if (open) return;
    if (needsSignIn && !path.startsWith("/signin") && !path.startsWith("/privacy")) router.replace("/signin");
    else if (me && !me.profile && !bare && path !== "/profile") router.replace("/onboarding");
  }, [me, needsSignIn, bare, open, path, router]);

  const offline = !online && <div className="offline" role="status"><Icon name="wifi" size={16} /> {tr("You’re offline. Showing what was last loaded; logging needs a connection.")}</div>;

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
              <span className="group">{tr("Your day")}</span>
              {TABS.map((t) => (
                <Link key={t.href} href={t.href} className="nav" aria-current={isActive(path, t.href) ? "page" : undefined}><Icon name={t.icon} /> {tr(t.label)}</Link>
              ))}
              <div className="sep" />
              <span className="group">{tr("Tools")}</span>
              {MORE.map((t) => (
                <Link key={t.href} href={t.href} className="nav" aria-current={isActive(path, t.href) ? "page" : undefined}><Icon name={t.icon} /> {tr(t.label)}</Link>
              ))}
              <p className="foot tiny muted">{tr("Educational nutrition information, not medical advice.")}</p>
            </nav>
            <div>
              <header className="topbar">
                <Link href="/" className="brand"><img src="/icon.svg" alt="" /> PlantPath</Link>
                <div className="row" style={{ gap: 8 }}>
                  <Link href="/grocery" className="iconbtn" aria-label={tr("Grocery list")}><Icon name="cart" size={20} /></Link>
                  <Link href="/nutrients" className="iconbtn" aria-label={tr("Nutrient guide")}><Icon name="shield" size={20} /></Link>
                  <Avatar me={me} />
                </div>
              </header>
              <header className="appbar">
                {path.startsWith("/recipes") || path.startsWith("/products") ? <span /> : <form className="appsearch" role="search" onSubmit={(e) => {
                  e.preventDefault();
                  const q = new FormData(e.currentTarget).get("q")?.toString().trim() ?? "";
                  router.push(q ? `/recipes?q=${encodeURIComponent(q)}` : "/recipes");
                }}>
                  <Icon name="search" size={18} />
                  <input name="q" type="search" placeholder={tr("Search recipes, dal, tofu, ragi…")} aria-label={tr("Search recipes")} />
                </form>}
                <span className="spacer" />
                <Link href="/grocery" className="iconbtn" aria-label={tr("Grocery list")} title={tr("Grocery list")}><Icon name="cart" size={20} /></Link>
                <Link href="/nutrients" className="iconbtn" aria-label={tr("Nutrient guide")} title={tr("Nutrient guide")}><Icon name="shield" size={20} /></Link>
                <Avatar me={me} />
              </header>
              {offline}
              <main className="main" id="main">{content}</main>
            </div>
            <nav className="tabbar" aria-label="Main">
              {TABS.map((t) => (
                <Link key={t.href} href={t.href} className="tab" aria-current={isActive(path, t.href) ? "page" : undefined}>
                  <Icon name={t.icon} /> {tr(t.short ?? t.label)}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </ToastProvider>
    </Ctx.Provider>
  );
}
