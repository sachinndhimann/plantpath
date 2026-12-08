"use client";
import { api } from "./api";

export interface CommunityMedia {
  kind: "photo" | "video"; url: string; cardUrl?: string; posterUrl?: string; posterCardUrl?: string;
  width?: number; height?: number; duration?: number;
}
export interface CommunityPost {
  id: string; createdAt: string; author: string; dish: string; cuisine: string | null; meal: string | null;
  tags: string[]; minutes: number | null; language: string; mediaKind: "photos" | "video"; media: CommunityMedia[];
  commentCount: number; isMine: boolean; status: "live" | "hidden" | "removed"; recipe: { id: string; title: string } | null;
  excerpt: string; body?: string; ingredients?: string[]; hiddenNote?: string;
}
export interface CommunityComment { id: number; author: string; text: string; createdAt: string; isMine: boolean; hidden: boolean }
export interface CommunityConfig {
  enabled: boolean; canPost: boolean; reason: null | "coming-soon" | "sign-in" | "pro"; signedIn: boolean; isPro: boolean; isAdmin: boolean;
  limits: { maxPhotos: number; photoMaxBytes: number; videoMaxBytes: number; videoMaxSeconds: number; thumbMaxBytes: number; postsPerDay: number };
  imageTypes: string[]; videoTypes: string[]; cuisines: string[]; meals: string[]; tags: string[];
  languages: Record<string, string>; recipes: { id: string; title: string }[]; ingredients: string[];
}

export const MEAL_LABEL: Record<string, string> = {
  breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner", snack: "Snack", dessert: "Dessert", drink: "Drink",
};
export const TAG_LABEL: Record<string, string> = {
  "protein-rich": "Protein-rich", budget: "Budget", quick: "Quick", "high-fibre": "High fibre", jain: "Jain",
  "no-onion-garlic": "No onion/garlic", "gluten-free": "Gluten-free", "oil-free": "Oil-free", "kid-friendly": "Kid-friendly",
  tiffin: "Tiffin", fasting: "Fasting", festive: "Festive", "meal-prep": "Meal prep",
};
export const REPORT_REASONS: [string, string][] = [
  ["not-plant-based", "Not plant-based"], ["unsafe", "Unsafe food advice"], ["rude", "Rude or shaming"],
  ["spam", "Spam or ads"], ["privacy", "Shows someone's private info"], ["other", "Something else"],
];

/** Words that usually mean an animal product. Plant versions ("tofu paneer", "peanut curd") are fine, so this only nudges. */
const ANIMAL = /\b(chicken|mutton|lamb|beef|pork|fish|prawns?|shrimp|eggs?|anda|keema|paneer|ghee|honey|butter|cheese|curd|dahi|yogh?urt|milk|cream|malai|khoya|mawa|gelatin)\b/i;
const PLANT = /\b(vegan|plant|soy|soya|tofu|peanut|cashew|almond|oat|coconut|rice|nut|kaju|groundnut)\b/i;
export function animalWords(text: string): string[] {
  const out = new Set<string>();
  for (const part of text.split(/[,.;\n]/)) {
    const m = part.match(ANIMAL);
    if (m && !PLANT.test(part)) out.add(m[1].toLowerCase());
  }
  return [...out];
}

export function timeAgo(iso: string): string {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 7 * 86400) return `${Math.floor(s / 86400)} d ago`;
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function fmtDuration(sec?: number) {
  if (sec == null) return "";
  const s = Math.round(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/* ---------------- preparing files on the phone ---------------- */

function canvasBlob(c: HTMLCanvasElement, q = 0.85): Promise<Blob> {
  return new Promise((ok, fail) => c.toBlob((b) => (b ? ok(b) : fail(new Error("Couldn't prepare the image."))), "image/jpeg", q));
}

/** Resize a photo to at most `edge` px and re-encode as JPEG. Drops EXIF on the phone too (the server strips it again). */
export async function preparePhoto(file: File, edge = 2000): Promise<Blob> {
  let bmp: ImageBitmap | HTMLImageElement;
  try {
    bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    // Older Safari: fall back to an <img>, which also applies EXIF orientation.
    bmp = await new Promise<HTMLImageElement>((ok, fail) => {
      const img = new Image();
      img.onload = () => ok(img);
      img.onerror = () => fail(new Error("This photo format isn't supported. Try a JPEG or PNG."));
      img.src = URL.createObjectURL(file);
    });
  }
  const w = "naturalWidth" in bmp ? bmp.naturalWidth : bmp.width;
  const h = "naturalHeight" in bmp ? bmp.naturalHeight : bmp.height;
  const k = Math.min(1, edge / Math.max(w, h));
  const c = document.createElement("canvas");
  c.width = Math.round(w * k);
  c.height = Math.round(h * k);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  if ("close" in bmp) bmp.close();
  return canvasBlob(c, 0.85);
}

/** Read a video's length and grab a cover frame, without uploading anything. */
export async function inspectVideo(file: File, at = 1): Promise<{ duration: number; poster: Blob; url: string }> {
  const url = URL.createObjectURL(file);
  const v = document.createElement("video");
  v.muted = true;
  v.playsInline = true;
  v.preload = "auto";
  v.src = url;
  await new Promise<void>((ok, fail) => {
    v.onloadedmetadata = () => ok();
    v.onerror = () => fail(new Error("This video can't be played here. Try an MP4 or MOV from your phone camera."));
  });
  const duration = v.duration;
  await new Promise<void>((ok) => {
    v.onseeked = () => ok();
    v.currentTime = Math.min(at, Math.max(0, duration / 2));
    setTimeout(ok, 4000);
  });
  const k = Math.min(1, 1280 / Math.max(v.videoWidth || 1, v.videoHeight || 1));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round((v.videoWidth || 720) * k));
  c.height = Math.max(1, Math.round((v.videoHeight || 1280) * k));
  c.getContext("2d")!.drawImage(v, 0, 0, c.width, c.height);
  return { duration, poster: await canvasBlob(c, 0.8), url };
}

/** Get a presigned S3 POST from the API, then upload straight to S3 with progress. Returns the S3 key. */
export async function uploadFile(kind: "photo" | "video" | "thumb", blob: Blob, contentType: string,
  onProgress?: (fraction: number) => void): Promise<string> {
  const p = await api<{ key: string; url: string; fields: Record<string, string> }>("/community/uploads", {
    method: "POST", body: { kind, contentType, size: blob.size },
  });
  const form = new FormData();
  for (const [k, v] of Object.entries(p.fields)) form.append(k, v);
  form.append("file", blob);
  await new Promise<void>((ok, fail) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", p.url);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(e.loaded / e.total);
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? ok() : fail(new Error("The upload was refused. Please try again.")));
    xhr.onerror = () => fail(new Error("The upload didn't go through. Check your connection and try again."));
    xhr.send(form);
  });
  onProgress?.(1);
  return p.key;
}
