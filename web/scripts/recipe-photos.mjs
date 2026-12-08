// Downloads openly licensed recipe photos from Wikimedia Commons, verifies the licence,
// crops them to 4:3 card size and writes WebP files to web/public/recipes/ plus a credits
// file the app reads (web/src/lib/recipePhotoCredits.json).
//
// Input: web/recipe-photos.json  { "<recipe-id>": { "commons": "File name.jpg", "focus": "centre" } }
//   or own photos:               { "<recipe-id>": { "local": "own/<file>.jpg", "credit": "Photo: …" } }
//   local files live in web/scripts/photo-src/ and are cropped the same way.
//
// Usage (needs network + sharp):   node scripts/recipe-photos.mjs
//        contact sheets for review: node scripts/recipe-photos.mjs --review photo-review/candidates.json
// The "Recipe photos" GitHub Action runs this and commits the output.
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const UA = "PlantPathRecipePhotos/1.0 (https://github.com/sachinndhimann/plantpath)";
const ALLOWED = /^(CC0|Public domain|PD.*|CC BY(-SA)? [1-4]\.0.*)$/i;
const W = 1200, H = 900, SMALL_W = 480, SMALL_H = 360;

const strip = (s = "") => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

async function commonsInfo(file) {
  const u = new URL("https://commons.wikimedia.org/w/api.php");
  Object.entries({ action: "query", titles: `File:${file}`, prop: "imageinfo", iiprop: "url|extmetadata", iiurlwidth: "1600", format: "json", formatversion: "2" })
    .forEach(([k, v]) => u.searchParams.set(k, v));
  const r = await fetch(u, { headers: { "User-Agent": UA } });
  if (!r.ok) throw new Error(`Commons API ${r.status} for ${file}`);
  const page = (await r.json()).query.pages[0];
  if (!page.imageinfo) throw new Error(`Not found on Commons: ${file}`);
  const ii = page.imageinfo[0], m = ii.extmetadata ?? {};
  const license = strip(m.LicenseShortName?.value);
  if (!ALLOWED.test(license)) throw new Error(`Licence not allowed for ${file}: ${license}`);
  return {
    url: ii.thumburl ?? ii.url,
    title: file,
    author: strip(m.Artist?.value) || "Unknown",
    license,
    licenseUrl: m.LicenseUrl?.value ?? (license === "CC0" ? "https://creativecommons.org/publicdomain/zero/1.0/" : undefined),
    sourceUrl: ii.descriptionurl,
  };
}

async function download(url) {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(url, { headers: { "User-Agent": UA } });
    if (r.ok) return Buffer.from(await r.arrayBuffer());
    if (r.status !== 429 && r.status < 500) throw new Error(`Download ${r.status} ${url}`);
    await new Promise((s) => setTimeout(s, 2000 * (i + 1)));
  }
  throw new Error(`Download failed ${url}`);
}

const POS = { centre: "centre", top: "top", bottom: "bottom", left: "left", right: "right", attention: sharp.strategy.attention };
const crop = (buf, focus = "attention", w = W, h = H) =>
  sharp(buf).rotate().resize(w, h, { fit: "cover", position: POS[focus] ?? POS.attention });

async function review(file) {
  const list = JSON.parse(await fs.readFile(path.resolve(process.cwd(), file), "utf8"));
  const outDir = path.resolve(ROOT, "..", "photo-review");
  await fs.mkdir(outDir, { recursive: true });
  for (const [id, files] of Object.entries(list)) {
    const tiles = [];
    for (const f of files) {
      try {
        const info = await commonsInfo(f);
        tiles.push(await crop(await download(info.url), "attention", 400, 300).jpeg({ quality: 70 }).toBuffer());
        console.log(`ok ${id}: ${f} (${info.license})`);
      } catch (e) { console.log(`skip ${id}: ${e.message}`); tiles.push(await sharp({ create: { width: 400, height: 300, channels: 3, background: "#ccc" } }).jpeg().toBuffer()); }
    }
    await sharp({ create: { width: 410 * tiles.length, height: 300, channels: 3, background: "#fff" } })
      .composite(tiles.map((t, i) => ({ input: t, left: i * 410, top: 0 })))
      .jpeg({ quality: 70 }).toFile(path.join(outDir, `${id}.jpg`));
  }
}

async function build() {
  const manifest = JSON.parse(await fs.readFile(path.join(ROOT, "recipe-photos.json"), "utf8"));
  const outDir = path.join(ROOT, "public", "recipes");
  const creditsPath = path.join(ROOT, "src", "lib", "recipePhotoCredits.json");
  await fs.mkdir(outDir, { recursive: true });
  const credits = {};
  for (const [id, entry] of Object.entries(manifest)) {
    if (id.startsWith("_")) continue;
    let buf, credit;
    if (entry.commons) {
      const info = await commonsInfo(entry.commons);
      buf = await download(info.url);
      credit = { ...info, ...(entry.author && { author: entry.author }), modified: "Cropped and resized" };
      delete credit.url;
      // Attribution licences need a named author: set "author" in the manifest when Commons has none.
      if (credit.author === "Unknown" && !/^(CC0|Public domain|PD)/i.test(credit.license)) throw new Error(`No author for ${entry.commons}; add "author" to the manifest`);
    } else if (entry.local) {
      buf = await fs.readFile(path.join(ROOT, "scripts", "photo-src", entry.local));
      credit = { author: entry.credit ?? "PlantPath", license: entry.license ?? "All rights reserved", own: true };
    } else continue;
    // Two pre-sized files: Vercel Services doesn't serve Next's /_next/image optimizer, so the
    // app picks between these itself (see DishArt's loader) instead of resizing on request.
    await crop(buf, entry.focus).webp({ quality: 72 }).toFile(path.join(outDir, `${id}.webp`));
    await crop(buf, entry.focus, SMALL_W, SMALL_H).webp({ quality: 70 }).toFile(path.join(outDir, `${id}-${SMALL_W}.webp`));
    credits[id] = { src: `/recipes/${id}.webp`, srcSmall: `/recipes/${id}-${SMALL_W}.webp`, width: W, height: H, ...credit };
    console.log(`photo ${id}: ${credit.title ?? entry.local} (${credit.license})`);
  }
  await fs.writeFile(creditsPath, JSON.stringify(credits, null, 2) + "\n");
}

const i = process.argv.indexOf("--review");
await (i > -1 ? review(process.argv[i + 1]) : build());
