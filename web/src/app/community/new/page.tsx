"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { BackLink, Callout, Empty, ErrorState, LoadingBlock } from "@/components/ui";
import { api, clearApiCache, useApi } from "@/lib/api";
import {
  MEAL_LABEL, TAG_LABEL, animalWords, fmtDuration, inspectVideo, preparePhoto, uploadFile,
  type CommunityConfig, type CommunityPost,
} from "@/lib/community";

type Photo = { id: string; blob: Blob; url: string };
type Video = { file: File; url: string; duration: number; poster: Blob; posterUrl: string };

export default function NewPostPage() {
  const { data: cfg, error, reload } = useApi<CommunityConfig>("/community/config");
  if (error && !cfg) return <ErrorState error={error} onRetry={reload} />;
  if (!cfg) return <LoadingBlock />;
  if (!cfg.canPost) {
    return (
      <div>
        <BackLink href="/community">Community</BackLink>
        {cfg.reason === "coming-soon" && <Empty icon="sprout" title="Sharing is coming soon">Posting photos and short videos opens shortly for PlantPath Pro members. You can already browse what others made.</Empty>}
        {cfg.reason === "sign-in" && <Empty icon="user" title="Sign in to share" action={<Link className="btn" href="/signin">Sign in with Google</Link>}>Posts stay with your Google account, so you can edit or delete them from any device.</Empty>}
        {cfg.reason === "pro" && <Empty icon="sprout" title="Sharing is part of PlantPath Pro" action={<Link className="btn mustard" href="/pricing">See PlantPath Pro</Link>}>Storing photos and videos costs money, so posting is part of Pro. Browsing and commenting stay free for everyone.</Empty>}
      </div>
    );
  }
  return <Composer cfg={cfg} />;
}

function Composer({ cfg }: { cfg: CommunityConfig }) {
  const router = useRouter();
  const lim = cfg.limits;
  const [mode, setMode] = useState<"photos" | "video">("photos");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [video, setVideo] = useState<Video | null>(null);
  const [prepping, setPrepping] = useState(false);
  const [dish, setDish] = useState("");
  const [body, setBody] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [meal, setMeal] = useState("");
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [ingText, setIngText] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [minutes, setMinutes] = useState("");
  const [recipeId, setRecipeId] = useState("");
  const [language, setLanguage] = useState("en");
  const [plantBased, setPlantBased] = useState(false);
  const [consent, setConsent] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);

  // Free preview memory when leaving the page.
  const urls = useRef<string[]>([]);
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);
  const track = (u: string) => { urls.current.push(u); return u; };

  async function addPhotos(files: FileList | null) {
    if (!files?.length) return;
    setErr(null);
    setPrepping(true);
    try {
      const room = lim.maxPhotos - photos.length;
      const picked = [...files].slice(0, room);
      if (files.length > room) setErr(`Up to ${lim.maxPhotos} photos per post.`);
      const out: Photo[] = [];
      for (const f of picked) {
        if (!f.type.startsWith("image/")) { setErr("Please pick photos (JPEG, PNG, WebP or HEIC)."); continue; }
        const blob = await preparePhoto(f);
        if (blob.size > lim.photoMaxBytes) { setErr("One photo is still too large after resizing."); continue; }
        out.push({ id: crypto.randomUUID(), blob, url: track(URL.createObjectURL(blob)) });
      }
      setPhotos((p) => [...p, ...out]);
    } catch (e) { setErr((e as Error).message); } finally { setPrepping(false); }
  }

  async function addVideo(files: FileList | null) {
    const f = files?.[0];
    if (!f) return;
    setErr(null);
    if (!cfg.videoTypes.includes(f.type)) { setErr("Videos must be MP4 or MOV (the usual phone camera formats)."); return; }
    if (f.size > lim.videoMaxBytes) { setErr(`That video is over ${Math.round(lim.videoMaxBytes / 1048576)} MB. Try recording at 720p or trimming it.`); return; }
    setPrepping(true);
    try {
      const v = await inspectVideo(f);
      if (v.duration > lim.videoMaxSeconds + 0.5) {
        URL.revokeObjectURL(v.url);
        setErr(`Videos can be up to ${lim.videoMaxSeconds} seconds. This one is ${fmtDuration(v.duration)}. Trim it in your phone's gallery and try again.`);
        return;
      }
      setVideo({ file: f, url: track(v.url), duration: v.duration, poster: v.poster, posterUrl: track(URL.createObjectURL(v.poster)) });
    } catch (e) { setErr((e as Error).message); } finally { setPrepping(false); }
  }

  function addIngredient(v: string) {
    const parts = v.split(",").map((x) => x.trim()).filter(Boolean);
    if (!parts.length) return;
    setIngredients((cur) => [...new Set([...cur, ...parts])].slice(0, 12));
    setIngText("");
  }

  const warnWords = animalWords([dish, body, ...ingredients].join("\n"));
  const hasMedia = mode === "photos" ? photos.length > 0 : !!video;
  const ready = hasMedia && dish.trim().length >= 2 && body.trim().length >= 10 && plantBased && consent && progress === null && !prepping;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ready) return;
    setErr(null);
    setProgress(0);
    try {
      const files: { kind: "photo" | "video" | "thumb"; blob: Blob; type: string }[] = mode === "photos"
        ? photos.map((p) => ({ kind: "photo" as const, blob: p.blob, type: "image/jpeg" }))
        : [{ kind: "video", blob: video!.file, type: video!.file.type }, { kind: "thumb", blob: video!.poster, type: "image/jpeg" }];
      const total = files.reduce((s, f) => s + f.blob.size, 0);
      let done = 0;
      const keys: string[] = [];
      for (const f of files) {
        keys.push(await uploadFile(f.kind, f.blob, f.type, (x) => setProgress(Math.min(0.95, (done + x * f.blob.size) / total))));
        done += f.blob.size;
      }
      setProgress(0.97);
      const post = await api<CommunityPost>("/community/posts", {
        method: "POST",
        body: {
          dish, body, cuisine: cuisine || null, meal: meal || null, tags, ingredients, language,
          minutes: minutes ? Number(minutes) : null, recipeId: recipeId || null, plantBased, consent,
          ...(mode === "photos" ? { photos: keys } : { video: keys[0], thumb: keys[1] }),
        },
      });
      clearApiCache();
      router.replace(`/community/${post.id}`);
    } catch (e2) {
      setErr((e2 as Error).message);
      setProgress(null);
    }
  }

  return (
    <form className="cnew" onSubmit={submit}>
      <BackLink href="/community">Community</BackLink>
      <div className="page-head"><div><h1>Share a dish</h1><p className="muted">Show what you cooked and how you made it. Others can ask questions in the comments.</p></div></div>

      <section className="card stack">
        <div className="seg" role="group" aria-label="Photos or video">
          <button type="button" aria-pressed={mode === "photos"} onClick={() => setMode("photos")}>Photos</button>
          <button type="button" aria-pressed={mode === "video"} onClick={() => setMode("video")}>Short video</button>
        </div>
        {mode === "photos" ? (
          <>
            <div className="cthumbs">
              {photos.map((p, i) => (
                <div key={p.id} className="cthumb">
                  <img src={p.url} alt={`Photo ${i + 1}`} />
                  <button type="button" className="iconbtn" aria-label={`Remove photo ${i + 1}`} onClick={() => setPhotos(photos.filter((x) => x.id !== p.id))}><Icon name="x" size={16} /></button>
                </div>
              ))}
              {photos.length < lim.maxPhotos && (
                <label className="cpick">
                  <Icon name="plus" size={26} />
                  <span className="small">{prepping ? "Preparing…" : photos.length ? "Add more" : "Add photos"}</span>
                  <input type="file" accept="image/*" multiple className="sr-only" disabled={prepping} onChange={(e) => { addPhotos(e.target.files); e.target.value = ""; }} />
                </label>
              )}
            </div>
            <small className="muted">Up to {lim.maxPhotos} photos. They&apos;re resized on your phone, and location and camera details are removed.</small>
          </>
        ) : (
          <>
            {video ? (
              <div className="cvideo-prev">
                <video src={video.url} poster={video.posterUrl} controls playsInline muted />
                <div className="row between"><span className="small muted">{fmtDuration(video.duration)} · {(video.file.size / 1048576).toFixed(1)} MB</span>
                  <button type="button" className="btn ghost sm" onClick={() => setVideo(null)}><Icon name="x" size={16} /> Remove</button></div>
              </div>
            ) : (
              <label className="cpick wide">
                <Icon name="plus" size={26} />
                <span className="small">{prepping ? "Checking the video…" : `Add a video (up to ${lim.videoMaxSeconds} seconds)`}</span>
                <input type="file" accept="video/mp4,video/quicktime" className="sr-only" disabled={prepping} onChange={(e) => { addVideo(e.target.files); e.target.value = ""; }} />
              </label>
            )}
            <small className="muted">MP4 or MOV, up to {lim.videoMaxSeconds} seconds and {Math.round(lim.videoMaxBytes / 1048576)} MB. Recording at 720p keeps it small. Location data is removed.</small>
          </>
        )}
      </section>

      <section className="card stack" style={{ marginTop: 14 }}>
        <h2 style={{ margin: 0 }}>About the dish</h2>
        <label className="field"><span>Dish name *</span><input className="input" required minLength={2} maxLength={80} value={dish} onChange={(e) => setDish(e.target.value)} placeholder="e.g. Soya chunk pulao" /></label>
        <label className="field"><span>How you made it *</span>
          <textarea className="input" required minLength={10} maxLength={2000} value={body} onChange={(e) => setBody(e.target.value)} placeholder="What went in, any swaps, tips, what you'd change next time." />
          <small>{body.length}/2000</small>
        </label>
        <div className="form-grid">
          <label className="field"><span>Cuisine or region</span>
            <select className="input" value={cuisine} onChange={(e) => setCuisine(e.target.value)}>
              <option value="">Choose…</option>{cfg.cuisines.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label className="field"><span>Time to make (minutes)</span><input className="input" type="number" inputMode="numeric" min={1} max={600} value={minutes} onChange={(e) => setMinutes(e.target.value)} /></label>
        </div>
        <div className="field"><span>Meal</span>
          <div className="chips wrap" role="group" aria-label="Meal">
            {cfg.meals.map((m) => <button type="button" key={m} className="chip" aria-pressed={meal === m} onClick={() => setMeal(meal === m ? "" : m)}>{MEAL_LABEL[m] ?? m}</button>)}
          </div>
        </div>
        <div className="field"><span>Main ingredients</span>
          {ingredients.length > 0 && <div className="chips wrap">{ingredients.map((x) => (
            <button type="button" key={x} className="chip" aria-pressed="true" aria-label={`Remove ${x}`} onClick={() => setIngredients(ingredients.filter((y) => y !== x))}>{x} <Icon name="x" size={14} /></button>
          ))}</div>}
          <div className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
            <input className="input" list="cing" value={ingText} maxLength={40} onChange={(e) => setIngText(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addIngredient(ingText); } }} placeholder="e.g. tofu, rajma, ragi" />
            <button type="button" className="btn secondary sm" onClick={() => addIngredient(ingText)} disabled={!ingText.trim()}>Add</button>
          </div>
          <datalist id="cing">{cfg.ingredients.map((x) => <option key={x} value={x} />)}</datalist>
        </div>
        <div className="field"><span>Tags</span>
          <div className="chips wrap" role="group" aria-label="Tags">
            {cfg.tags.map((t) => <button type="button" key={t} className="chip" aria-pressed={tags.includes(t)} onClick={() => setTags(tags.includes(t) ? tags.filter((x) => x !== t) : [...tags, t].slice(0, 8))}>{TAG_LABEL[t] ?? t}</button>)}
          </div>
        </div>
        <div className="form-grid">
          <label className="field"><span>Made from a PlantPath recipe? (optional)</span>
            <select className="input" value={recipeId} onChange={(e) => setRecipeId(e.target.value)}>
              <option value="">No, my own</option>{cfg.recipes.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
            </select>
          </label>
          <label className="field"><span>Language of your post</span>
            <select className="input" value={language} onChange={(e) => setLanguage(e.target.value)}>
              {Object.entries(cfg.languages).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
        </div>
      </section>

      <section className="card stack" style={{ marginTop: 14 }}>
        <Callout kind="info" title="Community guidelines">
          Community is for fully plant-based food: no dairy, ghee, paneer, eggs, honey, meat or fish. Keep it kind. Everyone is somewhere on their path, so no shaming. Avoid medical claims, and leave faces, addresses and other people&apos;s details out of the frame.
        </Callout>
        {warnWords.length > 0 && (
          <Callout kind="warn" title="Quick check">You mentioned {warnWords.join(", ")}. If it&apos;s a plant version (for example peanut curd or tofu paneer), say so in the text so others know.</Callout>
        )}
        <label className="cbox"><input type="checkbox" checked={plantBased} onChange={(e) => setPlantBased(e.target.checked)} /> This dish is 100% plant-based.</label>
        <label className="cbox"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> I took these photos or this video, and I&apos;m happy for PlantPath members to see them with my first name. I can delete the post any time.</label>
        {err && <Callout kind="danger">{err}</Callout>}
        {progress !== null && (
          <div className="stack-sm" aria-live="polite">
            <div className="nbar"><div className="track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} aria-label="Upload progress"><div className="fill" style={{ width: `${Math.round(progress * 100)}%` }} /></div></div>
            <span className="small muted">{progress < 0.96 ? `Uploading… ${Math.round(progress * 100)}%` : "Checking and publishing…"}</span>
          </div>
        )}
        <button className="btn block" disabled={!ready}>{progress !== null ? "Sharing…" : "Share with the community"}</button>
        {!hasMedia && <small className="muted">Add at least one photo or a video to share.</small>}
        <p className="tiny muted">See the <Link href="/privacy">privacy notice</Link> for how posts are stored.</p>
      </section>
    </form>
  );
}
