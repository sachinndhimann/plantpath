/** Draws a small "my week" card on a canvas, on the device. Nothing is uploaded. */
const W = 1080, H = 1350;

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const t = line ? `${line} ${word}` : word;
    if (ctx.measureText(t).width > maxW && line) { out.push(line); line = word; } else line = t;
  }
  if (line) out.push(line);
  return out;
}

export function drawWeekCard(headline: string, wins: string[], footer: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#F7F4EC"; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#52765B"; ctx.fillRect(0, 0, W, 24);
  const font = (px: number, w = 400) => `${w} ${px}px Roboto, "Noto Sans Devanagari", "Noto Sans Gurmukhi", system-ui, sans-serif`;
  let y = 130;
  ctx.fillStyle = "#D99B28"; ctx.font = font(36, 700); ctx.fillText("PlantPath", 80, y);
  y += 90;
  ctx.fillStyle = "#252923"; ctx.font = font(66, 700);
  for (const l of wrap(ctx, headline, W - 160).slice(0, 5)) { ctx.fillText(l, 80, y); y += 84; }
  y += 30;
  ctx.font = font(42);
  for (const w of wins.slice(0, 3)) {
    ctx.fillStyle = "#52765B"; ctx.fillText("✓", 80, y);
    ctx.fillStyle = "#252923";
    for (const l of wrap(ctx, w, W - 240).slice(0, 3)) { ctx.fillText(l, 150, y); y += 58; }
    y += 24;
  }
  ctx.fillStyle = "#52765B"; ctx.font = font(32);
  ctx.fillText(footer, 80, H - 80);
  return c;
}

export function toBlob(c: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((res) => c.toBlob(res, "image/png"));
}
