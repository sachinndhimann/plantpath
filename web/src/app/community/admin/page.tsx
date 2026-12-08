"use client";
import Link from "next/link";
import Icon from "@/components/Icon";
import { BackLink, Empty, ErrorState, LoadingBlock, useToast } from "@/components/ui";
import { api, useApi } from "@/lib/api";
import type { CommunityPost } from "@/lib/community";

type Queue = {
  posts: (CommunityPost & { reportCount: number; reports: string[] })[];
  comments: { id: number; postId: string; author: string; text: string; status: string; reportCount: number; reports: string[] }[];
};

export default function ModerationPage() {
  const toast = useToast();
  const { data, error, loading, reload } = useApi<Queue>("/community/admin/queue");
  async function act(kind: "posts" | "comments", id: string | number, action: "hide" | "restore" | "remove") {
    try {
      await api(`/community/admin/${kind}/${id}`, { method: "POST", body: { action } });
      toast(action === "remove" ? "Removed." : action === "hide" ? "Hidden." : "Restored.");
      reload();
    } catch (e) { toast((e as Error).message); }
  }
  if (error && !data) return <><BackLink href="/community">Community</BackLink><ErrorState error={error} onRetry={reload} /></>;
  if (loading && !data) return <LoadingBlock />;
  if (!data) return null;
  return (
    <div>
      <BackLink href="/community">Community</BackLink>
      <div className="page-head"><div><h1>Moderation</h1><p className="muted">Posts and comments that were reported or are hidden. Removing a post deletes its files.</p></div></div>
      {data.posts.length === 0 && data.comments.length === 0 && <Empty icon="check" title="Nothing to review">Reported posts and comments show up here.</Empty>}
      <div className="stack">
        {data.posts.map((p) => {
          const m = p.media[0];
          const img = m ? (m.kind === "video" ? m.posterCardUrl : m.cardUrl) : null;
          return (
            <div key={p.id} className="card row" style={{ gap: 14, alignItems: "flex-start", flexWrap: "nowrap" }}>
              {img && <img src={img} alt="" style={{ width: 96, height: 96, objectFit: "cover", borderRadius: 12, flex: "none" }} />}
              <div className="stack-sm" style={{ minWidth: 0, flex: 1 }}>
                <div className="row" style={{ gap: 6 }}><span className={`badge ${p.status === "hidden" ? "mustard" : "outline"}`}>{p.status}</span><span className="badge red">{p.reportCount} reports</span>{m?.kind === "video" && <span className="badge">video</span>}</div>
                <Link href={`/community/${p.id}`}><b>{p.dish}</b></Link>
                <span className="small muted">{p.author} · {p.excerpt}</span>
                {p.reports.length > 0 && <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>{p.reports.slice(0, 5).map((r, i) => <li key={i}>{r}</li>)}</ul>}
                <div className="row" style={{ gap: 6 }}>
                  {p.status === "hidden"
                    ? <button className="btn sm secondary" onClick={() => act("posts", p.id, "restore")}>Restore</button>
                    : <button className="btn sm secondary" onClick={() => act("posts", p.id, "hide")}>Hide</button>}
                  <button className="btn sm danger" onClick={() => act("posts", p.id, "remove")}><Icon name="trash" size={16} /> Remove</button>
                </div>
              </div>
            </div>
          );
        })}
        {data.comments.map((c) => (
          <div key={c.id} className="card stack-sm">
            <div className="row" style={{ gap: 6 }}><span className="badge">comment</span><span className={`badge ${c.status === "hidden" ? "mustard" : "outline"}`}>{c.status}</span><span className="badge red">{c.reportCount} reports</span></div>
            <span><b>{c.author}:</b> {c.text}</span>
            <Link className="small" href={`/community/${c.postId}`}>Open the post</Link>
            {c.reports.length > 0 && <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>{c.reports.slice(0, 5).map((r, i) => <li key={i}>{r}</li>)}</ul>}
            <div className="row" style={{ gap: 6 }}>
              {c.status === "hidden"
                ? <button className="btn sm secondary" onClick={() => act("comments", c.id, "restore")}>Restore</button>
                : <button className="btn sm secondary" onClick={() => act("comments", c.id, "hide")}>Hide</button>}
              <button className="btn sm danger" onClick={() => act("comments", c.id, "remove")}>Remove</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
