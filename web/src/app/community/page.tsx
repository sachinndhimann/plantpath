"use client";
import Link from "next/link";
import { Suspense, useDeferredValue, useState } from "react";
import { useSearchParams } from "next/navigation";
import Icon from "@/components/Icon";
import { Callout, Empty, ErrorState, LoadingBlock } from "@/components/ui";
import { api, useApi } from "@/lib/api";
import { MEAL_LABEL, TAG_LABEL, fmtDuration, timeAgo, type CommunityConfig, type CommunityPost } from "@/lib/community";

export default function CommunityPage() {
  return <Suspense fallback={<LoadingBlock rows={3} />}><CommunityFromUrl /></Suspense>;
}

function CommunityFromUrl() {
  const sp = useSearchParams();
  const recipe = sp.get("recipe") ?? "";
  return <Community key={recipe} recipe={recipe} />;
}

function ShareButton({ cfg }: { cfg: CommunityConfig | undefined }) {
  if (!cfg) return null;
  if (!cfg.enabled) return <span className="badge mustard">Sharing: coming soon</span>;
  if (cfg.canPost) return <Link href="/community/new" className="btn sm"><Icon name="plus" size={18} /> Share a dish</Link>;
  if (cfg.reason === "sign-in") return <Link href="/signin" className="btn sm secondary">Sign in to share</Link>;
  return <Link href="/pricing" className="btn sm mustard"><Icon name="sprout" size={18} /> Share with Pro</Link>;
}

function Community({ recipe }: { recipe: string }) {
  const { data: cfg } = useApi<CommunityConfig>("/community/config");
  const [q, setQ] = useState("");
  const dq = useDeferredValue(q.trim());
  const [meal, setMeal] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [tag, setTag] = useState("");
  const [mine, setMine] = useState(false);
  const params = new URLSearchParams({ ...(dq && { q: dq }), ...(meal && { meal }), ...(cuisine && { cuisine }),
    ...(tag && { tag }), ...(recipe && { recipe }), ...(mine && { mine: "true" }) });
  const path = `/community/posts?${params}`;
  const { data, error, loading, reload } = useApi<{ items: CommunityPost[]; nextCursor: string | null }>(path);
  const [more, setMore] = useState<{ items: CommunityPost[]; next: string | null; path: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const extra = more?.path === path ? more : null;
  const items = [...(data?.items ?? []), ...(extra?.items ?? [])];
  const next = extra ? extra.next : data?.nextCursor ?? null;
  const filtered = !!(dq || meal || cuisine || tag || mine || recipe);
  const recipeTitle = recipe ? cfg?.recipes.find((r) => r.id === recipe)?.title : null;

  async function loadMore() {
    if (!next) return;
    setBusy(true);
    try {
      const r = await api<{ items: CommunityPost[]; nextCursor: string | null }>(`${path}&cursor=${encodeURIComponent(next)}`);
      setMore({ items: [...(extra?.items ?? []), ...r.items], next: r.nextCursor, path });
    } finally { setBusy(false); }
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <p className="eyebrow">Community</p>
          <h1>What people are cooking</h1>
          <p className="muted">Real plant-based plates from PlantPath cooks. Get ideas, ask how they made it, and share your own.</p>
        </div>
        <div className="row" style={{ gap: 8 }}>
          {cfg?.isAdmin && <Link href="/community/admin" className="btn sm ghost"><Icon name="shield" size={18} /> Moderation</Link>}
          <ShareButton cfg={cfg} />
        </div>
      </div>

      {cfg && !cfg.enabled && (
        <Callout kind="info" title="Sharing is coming soon">You can already browse. Posting photos and short videos opens shortly for PlantPath Pro members.</Callout>
      )}
      {recipe && (
        <div className="row" style={{ gap: 8, margin: "4px 0 12px" }}>
          <span className="small">Made from <Link href={`/recipes/${recipe}`}>{recipeTitle ?? "this recipe"}</Link></span>
          <Link href="/community" className="btn ghost sm"><Icon name="x" size={16} /> Show all</Link>
        </div>
      )}

      <div className="stack" style={{ gap: 12, margin: "8px 0 18px" }}>
        <label className="search"><span className="sr-only">Search community posts</span><Icon name="search" size={20} stroke="var(--ink-2)" />
          <input className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search dishes, ingredients, cuisines…" />
        </label>
        <div className="chips" role="group" aria-label="Meal">
          <button className="chip" aria-pressed={!meal} onClick={() => setMeal("")}>All</button>
          {(cfg?.meals ?? Object.keys(MEAL_LABEL)).map((m) => (
            <button key={m} className="chip" aria-pressed={meal === m} onClick={() => setMeal(meal === m ? "" : m)}>{MEAL_LABEL[m] ?? m}</button>
          ))}
          {cfg?.signedIn && <>
            <span style={{ width: 1, background: "var(--line)", flex: "none" }} />
            <button className="chip" aria-pressed={mine} onClick={() => setMine(!mine)}><Icon name="user" size={16} /> My posts</button>
          </>}
        </div>
        <div className="chips" role="group" aria-label="Tags">
          <select className="chip" aria-label="Cuisine" value={cuisine} onChange={(e) => setCuisine(e.target.value)}>
            <option value="">Any cuisine</option>
            {cfg?.cuisines.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          {(cfg?.tags ?? []).slice(0, 8).map((t) => (
            <button key={t} className="chip" aria-pressed={tag === t} onClick={() => setTag(tag === t ? "" : t)}>{TAG_LABEL[t] ?? t}</button>
          ))}
        </div>
      </div>

      {error && !data && <ErrorState error={error} onRetry={reload} />}
      {loading && !data && <LoadingBlock rows={3} />}
      {data && items.length === 0 && (
        filtered
          ? <Empty icon="search" title="Nothing matches yet" action={<button className="btn secondary" onClick={() => { setQ(""); setMeal(""); setCuisine(""); setTag(""); setMine(false); }}>Clear filters</button>}>Try fewer filters or another word.</Empty>
          : <Empty icon="pot" title="No posts yet" action={<ShareButton cfg={cfg} />}>Be the first to show what you cooked this week.</Empty>
      )}
      {items.length > 0 && (
        <div className="ccards" aria-busy={loading}>
          {items.map((p) => <PostCard key={p.id} p={p} />)}
        </div>
      )}
      {next && <div className="row" style={{ justifyContent: "center", marginTop: 18 }}><button className="btn secondary" disabled={busy} onClick={loadMore}>{busy ? "Loading…" : "Show more"}</button></div>}
      <p className="tiny muted" style={{ marginTop: 22 }}>Posts are shared by PlantPath members and aren&apos;t checked by a nutritionist. Spot something wrong or unkind? Open the post and tap Report.</p>
    </div>
  );
}

function PostCard({ p }: { p: CommunityPost }) {
  const m = p.media[0];
  const img = m ? (m.kind === "video" ? m.posterCardUrl ?? m.posterUrl : m.cardUrl ?? m.url) : null;
  return (
    <Link href={`/community/${p.id}`} className="ccard">
      <div className="ccard-media">
        {img ? <img src={img} alt={p.dish} loading="lazy" decoding="async" /> : <div className="ccard-ph"><Icon name="pot" size={34} stroke="var(--leaf)" /></div>}
        {m?.kind === "video" && <span className="ccard-play" aria-label="Video"><Icon name="arrow" size={14} /> {fmtDuration(m.duration)}</span>}
        {p.mediaKind === "photos" && p.media.length > 1 && <span className="ccard-count">1/{p.media.length}</span>}
        {p.status === "hidden" && <span className="ccard-hidden">Under review</span>}
      </div>
      <div className="body">
        <span className="tiny muted">{p.author} · {timeAgo(p.createdAt)}</span>
        <h3>{p.dish}</h3>
        <span className="small muted">{[p.cuisine, p.meal && MEAL_LABEL[p.meal], p.minutes && `${p.minutes} min`].filter(Boolean).join(" · ")}</span>
        <div className="row" style={{ gap: 6 }}>
          {p.tags.slice(0, 2).map((t) => <span key={t} className="badge green">{TAG_LABEL[t] ?? t}</span>)}
          {p.commentCount > 0 && <span className="badge outline"><Icon name="chat" size={13} /> {p.commentCount}</span>}
        </div>
      </div>
    </Link>
  );
}
