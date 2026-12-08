"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import Icon from "@/components/Icon";
import { BackLink, Callout, ErrorState, LoadingBlock, Sheet, useToast } from "@/components/ui";
import { api, clearApiCache, useApi } from "@/lib/api";
import { MEAL_LABEL, REPORT_REASONS, TAG_LABEL, timeAgo, type CommunityComment, type CommunityConfig, type CommunityPost } from "@/lib/community";

type Detail = CommunityPost & { comments: CommunityComment[] };

export default function PostPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const { data: p, error, loading, reload, setData } = useApi<Detail>(`/community/posts/${id}`);
  const { data: cfg } = useApi<CommunityConfig>("/community/config");
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [report, setReport] = useState<null | { kind: "post" | "comment"; id: string | number }>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (error && !p) return <><BackLink href="/community">Community</BackLink><ErrorState error={error} onRetry={reload} /></>;
  if (loading && !p) return <LoadingBlock />;
  if (!p) return null;

  async function comment(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || !p) return;
    setSending(true);
    try {
      const c = await api<CommunityComment>(`/community/posts/${p.id}/comments`, { method: "POST", body: { text } });
      setData({ ...p, comments: [...p.comments, c], commentCount: p.commentCount + 1 });
      setText("");
    } catch (err) { toast((err as Error).message); } finally { setSending(false); }
  }

  async function removeComment(c: CommunityComment) {
    if (!p) return;
    await api(`/community/comments/${c.id}`, { method: "DELETE" });
    setData({ ...p, comments: p.comments.filter((x) => x.id !== c.id), commentCount: Math.max(0, p.commentCount - (c.hidden ? 0 : 1)) });
  }

  async function deletePost() {
    if (!p) return;
    await api(`/community/posts/${p.id}`, { method: "DELETE" });
    clearApiCache();
    toast("Your post was deleted.");
    router.replace("/community");
  }

  const facts = [p.cuisine, p.meal && MEAL_LABEL[p.meal], p.minutes && `${p.minutes} min`].filter(Boolean).join(" · ");
  return (
    <div className="cpost">
      <BackLink href="/community">Community</BackLink>
      {p.hiddenNote && <Callout kind="warn" title="Under review">{p.hiddenNote}</Callout>}
      <Media p={p} />
      <div className="stack" style={{ gap: 10, marginTop: 16 }}>
        <span className="small muted">{p.author} · {timeAgo(p.createdAt)}</span>
        <h1 style={{ margin: 0 }}>{p.dish}</h1>
        {facts && <span className="muted">{facts}</span>}
        {p.tags.length > 0 && <div className="row" style={{ gap: 6 }}>{p.tags.map((t) => <span key={t} className="badge green">{TAG_LABEL[t] ?? t}</span>)}</div>}
        <p style={{ whiteSpace: "pre-wrap", lineHeight: 1.6, margin: "6px 0 0" }}>{p.body}</p>
        {p.ingredients && p.ingredients.length > 0 && (
          <p className="small"><b>Main ingredients:</b> {p.ingredients.join(", ")}</p>
        )}
        {p.recipe && (
          <Link href={`/recipes/${p.recipe.id}`} className="card row between" style={{ textDecoration: "none" }}>
            <span><span className="tiny muted">Based on the PlantPath recipe</span><br /><b>{p.recipe.title}</b></span>
            <Icon name="chev" />
          </Link>
        )}
        <div className="row" style={{ gap: 8 }}>
          {p.isMine
            ? <button className="btn ghost sm" onClick={() => setConfirmDelete(true)}><Icon name="trash" size={16} /> Delete post</button>
            : cfg?.signedIn && <button className="btn ghost sm" onClick={() => setReport({ kind: "post", id: p.id })}><Icon name="alert" size={16} /> Report</button>}
        </div>
      </div>

      <section className="section">
        <h2>Comments{p.commentCount ? ` (${p.commentCount})` : ""}</h2>
        {p.comments.length === 0 && <p className="muted small">No comments yet. Ask how they made it, or say what you&apos;d try.</p>}
        <ul className="ccomments">
          {p.comments.map((c) => (
            <li key={c.id}>
              <div className="row between"><b className="small">{c.author}</b><span className="tiny muted">{timeAgo(c.createdAt)}</span></div>
              {c.hidden ? <p className="small muted">Hidden while a moderator reviews it.</p> : <p>{c.text}</p>}
              <div className="row" style={{ gap: 4 }}>
                {(c.isMine || p.isMine) && <button className="btn ghost sm" onClick={() => removeComment(c)}>Delete</button>}
                {!c.isMine && cfg?.signedIn && <button className="btn ghost sm" onClick={() => setReport({ kind: "comment", id: c.id })}>Report</button>}
              </div>
            </li>
          ))}
        </ul>
        {cfg?.signedIn ? (
          <form className="stack" style={{ gap: 8, marginTop: 12 }} onSubmit={comment}>
            <label className="field"><span className="sr-only">Add a comment</span>
              <textarea className="input" style={{ minHeight: 80 }} maxLength={600} value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask a question or share a tip. Keep it kind." />
            </label>
            <button className="btn sm" style={{ alignSelf: "flex-start" }} disabled={sending || !text.trim()}>{sending ? "Posting…" : "Post comment"}</button>
          </form>
        ) : <p className="small"><Link href="/signin">Sign in with Google</Link> to comment.</p>}
      </section>

      {report && <ReportSheet target={report} onClose={() => setReport(null)} />}
      {confirmDelete && (
        <Sheet title="Delete this post?" onClose={() => setConfirmDelete(false)}>
          <p className="muted">The photos or video and all comments will be deleted. This can&apos;t be undone.</p>
          <div className="row" style={{ gap: 8, marginTop: 12 }}>
            <button className="btn danger" onClick={deletePost}>Delete</button>
            <button className="btn secondary" onClick={() => setConfirmDelete(false)}>Keep it</button>
          </div>
        </Sheet>
      )}
    </div>
  );
}

function Media({ p }: { p: CommunityPost }) {
  if (p.media.length === 0) return null;
  const v = p.media[0];
  if (v.kind === "video") {
    return (
      <div className="cmedia video">
        <video src={v.url} poster={v.posterUrl} controls playsInline preload="none" aria-label={`Video of ${p.dish}`} />
      </div>
    );
  }
  return (
    <>
      <div className="cmedia" role="group" aria-label="Photos">
        {p.media.map((m, i) => (
          <img key={m.url} src={m.url} alt={`${p.dish}, photo ${i + 1} of ${p.media.length}`} width={m.width} height={m.height} loading={i ? "lazy" : "eager"} />
        ))}
      </div>
      {p.media.length > 1 && <p className="tiny muted" style={{ textAlign: "center", margin: "6px 0 0" }}>{p.media.length} photos · swipe to see more</p>}
    </>
  );
}

function ReportSheet({ target, onClose }: { target: { kind: "post" | "comment"; id: string | number }; onClose: () => void }) {
  const toast = useToast();
  const [reason, setReason] = useState("");
  const [text, setText] = useState("");
  async function send(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api(`/community/${target.kind === "post" ? "posts" : "comments"}/${target.id}/report`, { method: "POST", body: { reason, text } });
      toast("Thanks. A moderator will take a look.");
      onClose();
    } catch (err) { toast((err as Error).message); }
  }
  return (
    <Sheet title={target.kind === "post" ? "Report this post" : "Report this comment"} onClose={onClose}>
      <form className="stack" onSubmit={send}>
        <div className="stack-sm" role="radiogroup" aria-label="Reason">
          {REPORT_REASONS.map(([v, l]) => (
            <label key={v} className="cbox"><input type="radio" name="reason" value={v} checked={reason === v} onChange={() => setReason(v)} /> {l}</label>
          ))}
        </div>
        <label className="field"><span>Anything to add? (optional)</span><textarea className="input" maxLength={500} value={text} onChange={(e) => setText(e.target.value)} /></label>
        <button className="btn" disabled={!reason}>Send report</button>
      </form>
    </Sheet>
  );
}
