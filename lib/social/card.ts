"use client";

// Photocard renderer. Draws a story card (photo, headline, section, date,
// logo, footer) on a canvas from a template, in the browser, so editors see
// exactly what will be posted. Output is a JPEG data URL.
import { getBlob } from "@/lib/blobstore";
import { stockSrc } from "@/lib/photos";
import { CARD_SIZES } from "./platforms";

export type CardTemplate = {
  size: string; layout: string; primary: string; accent: string; ink: string; paper: string;
  fontScale: number; overlay: number; logo: string; showCategory: boolean; showDate: boolean; showWebsite: boolean; footer: string; badge: string;
};

/** Sponsor strip (995×100) printed under the card. */
export type CardSponsor = { image?: string | null; text?: string; title?: string };
export type CardData = { headline: string; category?: string; date?: string; photo?: string | null; lang: "bn" | "en"; breaking?: boolean; sponsor?: CardSponsor | null;
  /** One or two sentences under the headline (True News layout). */
  summary?: string };

export const DEFAULT_TEMPLATE: CardTemplate = {
  size: "Portrait 1080×1350", layout: "True News", primary: "#D7141A", accent: "#FFFFFF", ink: "#FFFFFF", paper: "#D7141A",
  fontScale: 100, overlay: 0, logo: "Bottom left", showCategory: true, showDate: true, showWebsite: true, footer: "www.truenews.press", badge: "",
};

export function toTemplate(r: Record<string, unknown> | undefined | null): CardTemplate {
  const t = { ...DEFAULT_TEMPLATE } as Record<string, unknown>;
  if (r) for (const k of Object.keys(DEFAULT_TEMPLATE)) if (r[k] !== undefined && r[k] !== null && r[k] !== "") t[k] = r[k];
  return { ...(t as CardTemplate), fontScale: Number(t.fontScale) || 100, overlay: Number(t.overlay) || 0, showCategory: !!t.showCategory, showDate: !!t.showDate, showWebsite: !!t.showWebsite };
}

/* ---------- helpers ---------- */

function rgb(c: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c.trim());
  if (!m) return null;
  const h = m[1].length === 3 ? m[1].split("").map((x) => x + x).join("") : m[1];
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}
function lum(c: string) {
  const v = rgb(c);
  if (!v) return 0;
  const [r, g, b] = v.map((x) => {
    const s = x / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a: string, b: string) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
/** The template colour if it reads well on the background, otherwise white or near-black. */
export function readable(fg: string, bg: string, min = 3) {
  if (rgb(fg) && rgb(bg) && contrast(fg, bg) >= min) return fg;
  return contrast("#ffffff", bg) >= contrast("#111111", bg) ? "#ffffff" : "#111111";
}
const muted = (bg: string) => (lum(bg) > 0.4 ? "#4B5563" : "rgba(255,255,255,.82)");
const PHOTO = "#000000";

/** Turns a stored image reference into something an <img> can load. */
export async function resolveRef(ref?: string | null): Promise<string | null> {
  if (!ref) return null;
  if (ref.startsWith("stock:")) return stockSrc(ref.slice(6));
  if (ref.startsWith("idb:")) {
    const b = await getBlob(ref);
    return b ? URL.createObjectURL(b) : null;
  }
  return ref;
}

function loadImage(src: string | null): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    // Remote photos (Unsplash, Pexels) must allow CORS, otherwise the canvas could not be exported; we fall back to a colour field.
    if (/^https?:/.test(src) && !src.startsWith(window.location.origin)) img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

let fontsReady: Promise<unknown> | null = null;
function loadFonts() {
  fontsReady ??= Promise.all([
    document.fonts.load('700 64px "Hind Siliguri"', "অআকখ"),
    document.fonts.load('600 32px "Hind Siliguri"', "অআকখ"),
    document.fonts.load("800 64px Inter", "Ab"),
    document.fonts.load("300 40px Outfit", "True"),
    document.fonts.load("800 40px Outfit", "News."),
  ]).catch(() => null);
  return fontsReady;
}

const headFont = (lang: "bn" | "en", px: number) => (lang === "bn" ? `700 ${px}px "Hind Siliguri", "Noto Sans Bengali", sans-serif` : `800 ${px}px Inter, Arial, sans-serif`);
const smallFont = (lang: "bn" | "en", px: number, w = 600) => (lang === "bn" ? `${w} ${px}px "Hind Siliguri", sans-serif` : `${w} ${px}px Inter, Arial, sans-serif`);

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  const words = text.replace(/\s+/g, " ").trim().split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width <= maxW || !line) line = t;
    else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Largest font size (from `start` down) at which the headline fits in the box. */
function fitText(ctx: CanvasRenderingContext2D, text: string, lang: "bn" | "en", maxW: number, maxH: number, start: number, lineH = 1.28) {
  let px = start;
  for (; px > 18; px -= 2) {
    ctx.font = headFont(lang, px);
    const lines = wrap(ctx, text, maxW);
    if (lines.length * px * lineH <= maxH) return { px, lines, lh: px * lineH, font: headFont(lang, px) };
  }
  ctx.font = headFont(lang, px);
  return { px, lines: wrap(ctx, text, maxW), lh: px * lineH, font: headFont(lang, px) };
}

function drawLines(ctx: CanvasRenderingContext2D, f: { lines: string[]; lh: number; px: number; font: string }, x: number, y: number, color: string, align: CanvasTextAlign = "left") {
  ctx.font = f.font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  f.lines.forEach((l, i) => ctx.fillText(l, x, y + i * f.lh));
  ctx.textAlign = "left";
}

function cover(ctx: CanvasRenderingContext2D, img: HTMLImageElement | null, x: number, y: number, w: number, h: number, fallback: [string, string]) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  if (img) {
    const r = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const iw = img.naturalWidth * r;
    const ih = img.naturalHeight * r;
    ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
  } else {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, fallback[0]);
    g.addColorStop(1, fallback[1]);
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}

function shade(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, strength: number, fromTop = 0.35) {
  if (strength <= 0) return;
  const g = ctx.createLinearGradient(0, y + h * fromTop, 0, y + h);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, `rgba(0,0,0,${Math.min(0.95, strength / 100 + 0.15)})`);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** True News wordmark in its red box, drawn at (x, y). */
function logoAt(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, box = "#D40000") {
  ctx.fillStyle = box;
  roundRect(ctx, x, y, size, size * 0.82, size * 0.08);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "alphabetic";
  ctx.font = `300 ${size * 0.3}px Outfit, Arial, sans-serif`;
  ctx.fillText("True", x + size * 0.11, y + size * 0.36);
  ctx.font = `800 ${size * 0.32}px Outfit, Arial, sans-serif`;
  ctx.fillText("News.", x + size * 0.11, y + size * 0.7);
}

/** Logo in one of the four corners (or hidden). */
function logo(ctx: CanvasRenderingContext2D, pos: string, W: number, H: number, size: number, box = "#D40000") {
  if (pos === "Hidden") return;
  const m = W * 0.045;
  logoAt(ctx, pos.includes("right") ? W - m - size : m, pos.startsWith("Bottom") ? H - m - size * 0.82 : m, size, box);
}

function chip(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, px: number, bg: string, fg: string, lang: "bn" | "en") {
  ctx.font = smallFont(lang, px, 700);
  const w = ctx.measureText(text).width + px * 1.1;
  ctx.fillStyle = bg;
  roundRect(ctx, x, y, w, px * 1.75, px * 0.25);
  ctx.fill();
  ctx.fillStyle = readable(fg, bg, 3);
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + px * 0.55, y + px * 0.92);
  return w;
}

function footer(ctx: CanvasRenderingContext2D, t: CardTemplate, d: CardData, x: number, y: number, w: number, px: number, color: string, muted: string) {
  ctx.textBaseline = "middle";
  if (t.showWebsite && t.footer) {
    ctx.font = smallFont(d.lang, px, 700);
    ctx.fillStyle = color;
    ctx.fillText(t.footer, x, y);
  }
  if (t.showDate && d.date) {
    ctx.font = smallFont(d.lang, px, 500);
    ctx.fillStyle = muted;
    ctx.textAlign = "right";
    ctx.fillText(d.date, x + w, y);
    ctx.textAlign = "left";
  }
}

/** White True News wordmark (no box) with the web address under it, as in the house photocard. */
function wordmark(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color = "#fff") {
  ctx.fillStyle = color;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.font = `300 ${78 * s}px Outfit, Arial, sans-serif`;
  ctx.fillText("True", x - 4 * s, y + 62 * s);
  ctx.font = `800 ${80 * s}px Outfit, Arial, sans-serif`;
  ctx.fillText("News.", x - 4 * s, y + 124 * s);
  ctx.font = `600 ${21 * s}px Inter, Arial, sans-serif`;
  ctx.fillText("truenews.press", x + 30 * s, y + 152 * s);
}

/** Faint globe lines on the red panel (latitudes and longitudes), clipped to the panel. */
function globe(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, s: number) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const cx = x + w * 0.5;
  const cy = y + h * 0.62;
  const R = Math.max(w, h) * 0.72;
  ctx.strokeStyle = "rgba(255,255,255,.075)";
  ctx.lineWidth = 2.2 * s;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.stroke();
  for (const lat of [-60, -35, -12, 12, 35, 60]) {
    const ly = cy + R * Math.sin((lat * Math.PI) / 180);
    const rx = R * Math.cos((lat * Math.PI) / 180);
    ctx.beginPath();
    ctx.ellipse(cx, ly, rx, rx * 0.14, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const lon of [20, 45, 70]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, R * Math.sin((lon * Math.PI) / 180), R, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(cx, cy - R);
  ctx.lineTo(cx, cy + R);
  ctx.stroke();
  ctx.restore();
}

/** Wraps text to at most `max` lines, ending the last one with "…" when it is cut. */
function clampLines(ctx: CanvasRenderingContext2D, text: string, maxW: number, max: number) {
  const lines = wrap(ctx, text, maxW);
  if (lines.length <= max) return lines;
  const out = lines.slice(0, max);
  let last = out[max - 1];
  while (last.length > 1 && ctx.measureText(`${last}…`).width > maxW) last = last.slice(0, -1).trimEnd();
  out[max - 1] = `${last}…`;
  return out;
}

/**
 * The house True News photocard: photo on top, red panel with faint globe lines, a white rounded frame
 * around the story, an underlined section, a large headline and the standfirst, then a footer band
 * with the wordmark, the website and the date.
 */
function drawTrueNews(ctx: CanvasRenderingContext2D, t: CardTemplate, d: CardData, img: HTMLImageElement | null, W: number, H: number, badge: string) {
  const wide = W / H > 1.4;
  const s = (wide ? H / 1000 : W / 1280);
  const k = (t.fontScale || 100) / 100;
  const red = t.primary || "#D7141A";
  const ink = readable(t.ink || "#FFFFFF", red, 4.5);
  const footH = (wide ? 150 : 222) * s;
  const lineY = H - footH;
  // Photo and panel
  const photoW = wide ? W * 0.46 : W;
  const photoH = wide ? lineY : H > W * 1.5 ? H * 0.46 : H > W ? H * 0.455 : H * 0.4;
  ctx.fillStyle = red;
  ctx.fillRect(0, 0, W, H);
  globe(ctx, wide ? photoW : 0, wide ? 0 : photoH, wide ? W - photoW : W, (wide ? lineY : lineY - photoH), s);
  cover(ctx, img, 0, 0, photoW, photoH, ["#1f2937", red]);
  shade(ctx, 0, 0, photoW, photoH, t.overlay, 0.5);
  // Frame
  const fx = wide ? photoW * 0.06 : 97 * s;
  const fy = (wide ? 40 : 85) * s;
  const fw = W - fx * 2;
  const fh = lineY - (wide ? 45 : 125) * s - fy;
  ctx.strokeStyle = "rgba(255,255,255,.95)";
  ctx.lineWidth = 3 * s;
  roundRect(ctx, fx, fy, fw, fh, 46 * s);
  ctx.stroke();
  // Text
  const tx = wide ? photoW + 50 * s : 135 * s;
  const tw = (wide ? W - fx - 40 * s : fx + fw - 40 * s) - tx;
  let y = (wide ? fy + 40 * s : photoH + 22 * s);
  const bottom = fy + fh - (wide ? 35 : 22) * s;
  if (t.showCategory && d.category) {
    const px = 34 * s;
    ctx.font = smallFont(d.lang, px, 600);
    ctx.fillStyle = ink;
    ctx.textBaseline = "top";
    ctx.fillText(d.category, tx, y);
    const cw = ctx.measureText(d.category).width;
    ctx.fillRect(tx, y + px * 1.32, cw, Math.max(2, 2.6 * s));
    y += px * 1.75;
  }
  // Standfirst: up to 3 lines (2 on short cards), measured first so the headline gets the rest.
  const sumPx = (wide ? 30 : 38) * s;
  const sumLh = sumPx * 1.36;
  ctx.font = smallFont(d.lang, sumPx, 500);
  const sum = d.summary?.trim() ? clampLines(ctx, d.summary.trim(), tw, H > W ? 3 : 2) : [];
  const sumH = sum.length ? sum.length * sumLh + 12 * s : 0;
  const f = fitText(ctx, d.headline, d.lang, tw, bottom - y - sumH, (wide ? 64 : 92) * s * k, 1.24);
  drawLines(ctx, f, tx, y, ink);
  y += f.lines.length * f.lh + 12 * s;
  if (sum.length) {
    ctx.font = smallFont(d.lang, sumPx, 500);
    ctx.fillStyle = ink === "#FFFFFF" || ink === "#ffffff" ? "rgba(255,255,255,.96)" : ink;
    ctx.textBaseline = "top";
    sum.forEach((l, i) => ctx.fillText(l, tx, y + i * sumLh));
  }
  if (badge) chip(ctx, badge, fx + 38 * s, fy + 34 * s, 30 * s, "#111111", "#FFFFFF", d.lang);
  // Footer band
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, lineY, W, Math.max(3, 5 * s));
  const fs = wide ? s * 0.72 : s;
  if (t.logo !== "Hidden") wordmark(ctx, (wide ? 60 : 120) * s, lineY + (footH - 152 * fs) / 2 - 6 * fs, fs);
  const rx = W - (wide ? 60 : 105) * s;
  ctx.textAlign = "right";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#FFFFFF";
  const mid = lineY + footH / 2;
  if (t.showWebsite && t.footer) {
    ctx.font = `700 ${30 * fs}px Inter, Arial, sans-serif`;
    ctx.fillText(t.footer, rx, mid + (t.showDate && d.date ? 0 : 10 * fs));
  }
  if (t.showDate && d.date) {
    ctx.font = smallFont(d.lang, 25 * fs, 500);
    ctx.fillText(`${d.lang === "bn" ? "তারিখ" : "Date"}: ${d.date}`, rx, mid + 36 * fs);
  }
  ctx.textAlign = "left";
}

/* ---------- layouts ---------- */

async function renderBase(tplIn: Partial<CardTemplate>, d: CardData): Promise<HTMLCanvasElement> {
  const t = { ...DEFAULT_TEMPLATE, ...tplIn };
  const { w: W, h: H } = CARD_SIZES[t.size] ?? CARD_SIZES["Square 1080×1080"];
  await loadFonts();
  const img = await loadImage(await resolveRef(d.photo));
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const pad = Math.round(Math.min(W, H) * 0.065);
  const k = (t.fontScale || 100) / 100;
  const base = Math.min(W, H);
  const fb: [string, string] = ["#1f2937", t.primary];
  const badge = t.badge || (d.breaking ? (d.lang === "bn" ? "ব্রেকিং" : "BREAKING") : "");
  const logoSize = base * 0.15;
  const wide = W / H > 1.4;
  ctx.fillStyle = t.paper;
  ctx.fillRect(0, 0, W, H);

  switch (t.layout) {
    case "True News":
      drawTrueNews(ctx, t, d, img, W, H, badge);
      break;
    case "Breaking": {
      cover(ctx, img, 0, 0, W, H, fb);
      shade(ctx, 0, 0, W, H, Math.max(45, t.overlay), 0.2);
      const barH = base * 0.085;
      ctx.fillStyle = t.primary;
      ctx.fillRect(0, H - barH, W, barH);
      footer(ctx, t, d, pad, H - barH / 2, W - pad * 2, base * 0.032, readable("#ffffff", t.primary), muted(t.primary));
      const f = fitText(ctx, d.headline, d.lang, W - pad * 2, (wide ? H * 0.42 : H * 0.34), base * 0.075 * k);
      const ty = H - barH - pad * 0.8 - f.lines.length * f.lh;
      if (badge) chip(ctx, badge, pad, ty - base * 0.085, base * 0.036, t.primary, t.accent || "#fff", d.lang);
      drawLines(ctx, f, pad, ty, readable(t.ink, PHOTO, 4.5));
      logo(ctx, t.logo, W, H, logoSize);
      break;
    }
    case "Bold band": {
      cover(ctx, img, 0, 0, W, H, fb);
      shade(ctx, 0, 0, W, H, t.overlay, 0.3);
      const bandH = H * (wide ? 0.46 : H > W * 1.5 ? 0.3 : 0.38);
      const by = H - bandH;
      ctx.fillStyle = t.paper;
      ctx.fillRect(0, by, W, bandH);
      ctx.fillStyle = t.accent;
      ctx.fillRect(0, by - base * 0.012, W, base * 0.012);
      let y = by + pad * 0.7;
      if (t.showCategory && d.category) {
        ctx.font = smallFont(d.lang, base * 0.034, 700);
        ctx.fillStyle = readable(t.accent, t.paper);
        ctx.textBaseline = "top";
        ctx.fillText(d.category, pad, y);
        y += base * 0.06;
      }
      const footH = base * 0.07;
      const f = fitText(ctx, d.headline, d.lang, W - pad * 2, bandH - (y - by) - footH - pad * 0.4, base * 0.07 * k);
      drawLines(ctx, f, pad, y, readable(t.ink, t.paper, 4.5));
      footer(ctx, t, d, pad, H - footH / 2 - pad * 0.2, W - pad * 2, base * 0.03, readable(t.accent, t.paper), muted(t.paper));
      if (badge) chip(ctx, badge, pad, by - base * 0.1, base * 0.034, t.primary, "#fff", d.lang);
      logo(ctx, t.logo, W, H, logoSize, t.logo.startsWith("Bottom") ? "#000" : "#D40000");
      break;
    }
    case "Quote": {
      cover(ctx, img, 0, 0, W, H, fb);
      ctx.fillStyle = `rgba(0,0,0,${Math.min(0.9, (t.overlay || 60) / 100)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = t.accent;
      ctx.font = `800 ${base * 0.28}px Georgia, serif`;
      ctx.textBaseline = "top";
      ctx.fillText("“", pad, pad * 0.6);
      const f = fitText(ctx, d.headline, d.lang, W - pad * 2.4, H * 0.5, base * 0.07 * k, 1.35);
      const ty = (H - f.lines.length * f.lh) / 2;
      drawLines(ctx, f, pad * 1.2, ty, readable(t.ink, PHOTO, 4.5));
      ctx.fillStyle = t.accent;
      ctx.fillRect(pad * 1.2, ty + f.lines.length * f.lh + base * 0.03, base * 0.12, base * 0.008);
      if (t.showCategory && d.category) {
        ctx.font = smallFont(d.lang, base * 0.034, 700);
        ctx.fillStyle = "#fff";
        ctx.fillText(d.category, pad * 1.2, ty + f.lines.length * f.lh + base * 0.06);
      }
      footer(ctx, t, d, pad, H - pad, W - pad * 2, base * 0.03, "#fff", "rgba(255,255,255,.75)");
      logo(ctx, t.logo === "Hidden" ? "Hidden" : "Top right", W, H, logoSize * 0.8);
      break;
    }
    case "Minimal": {
      ctx.fillStyle = t.paper;
      ctx.fillRect(0, 0, W, H);
      const ph = wide ? H - pad * 2 : H * (H > W * 1.5 ? 0.5 : 0.48);
      const pw = wide ? W * 0.46 : W - pad * 2;
      cover(ctx, img, pad, pad, pw, ph, fb);
      const tx = wide ? pad * 2 + pw : pad;
      const tw = wide ? W - tx - pad : W - pad * 2;
      let y = wide ? pad : pad + ph + pad * 0.5;
      ctx.fillStyle = t.primary;
      ctx.fillRect(tx, y, base * 0.09, base * 0.008);
      y += base * 0.028;
      if (t.showCategory && d.category) {
        ctx.font = smallFont(d.lang, base * 0.032, 700);
        ctx.fillStyle = readable(t.primary, t.paper);
        ctx.textBaseline = "top";
        ctx.fillText(d.category, tx, y);
        y += base * 0.055;
      }
      const lw = t.logo === "Hidden" ? 0 : base * 0.095;
      const footTop = H - pad - Math.max(lw * 0.82, base * 0.04);
      const f = fitText(ctx, d.headline, d.lang, tw, footTop - y - base * 0.025, base * 0.066 * k);
      drawLines(ctx, f, tx, y, readable(t.ink, t.paper, 4.5));
      if (lw) logoAt(ctx, tx, H - pad - lw * 0.82, lw);
      footer(ctx, t, d, tx + (lw ? lw + base * 0.03 : 0), H - pad - Math.max(lw * 0.41, base * 0.02), tw - (lw ? lw + base * 0.03 : 0), base * 0.03, readable(t.primary, t.paper), muted(t.paper));
      if (badge) chip(ctx, badge, pad * 1.4, pad * 1.4, base * 0.034, t.primary, "#fff", d.lang);
      break;
    }
    case "Split": {
      const vertical = !wide;
      const pw = vertical ? W : W * 0.5;
      const ph = vertical ? H * 0.5 : H;
      cover(ctx, img, 0, 0, pw, ph, fb);
      const px0 = vertical ? 0 : pw;
      const py0 = vertical ? ph : 0;
      ctx.fillStyle = t.paper;
      ctx.fillRect(px0, py0, W - px0, H - py0);
      ctx.fillStyle = t.accent;
      if (vertical) ctx.fillRect(0, ph - base * 0.012, W, base * 0.012);
      else ctx.fillRect(pw - base * 0.012, 0, base * 0.012, H);
      const tx = px0 + pad;
      const tw = W - px0 - pad * 2;
      let y = py0 + pad;
      if (t.showCategory && d.category) {
        chip(ctx, d.category, tx, y, base * 0.032, t.accent, "#fff", d.lang);
        y += base * 0.085;
      }
      const footY = H - pad;
      const f = fitText(ctx, d.headline, d.lang, tw, footY - y - base * 0.09, base * 0.064 * k);
      drawLines(ctx, f, tx, y, readable(t.ink, t.paper, 4.5));
      footer(ctx, t, d, tx, footY - base * 0.01, tw, base * 0.03, readable(t.ink, t.paper), muted(t.paper));
      logo(ctx, t.logo, W, H, logoSize * 0.85);
      if (badge) chip(ctx, badge, tx, py0 + pad * 0.3, base * 0.03, t.primary, "#fff", d.lang);
      break;
    }
    default: {
      // Classic: photo on top, headline panel below.
      const ph = wide ? H * 0.56 : H > W * 1.5 ? H * 0.55 : H * (H > W ? 0.56 : 0.54);
      cover(ctx, img, 0, 0, W, ph, fb);
      shade(ctx, 0, 0, W, ph, t.overlay, 0.5);
      ctx.fillStyle = t.paper;
      ctx.fillRect(0, ph, W, H - ph);
      ctx.fillStyle = t.primary;
      ctx.fillRect(0, ph, W, base * 0.014);
      let y = ph + pad * 0.65;
      if (t.showCategory && d.category) {
        chip(ctx, d.category, pad, y, base * 0.03, t.primary, "#fff", d.lang);
        y += base * 0.075;
      }
      const footH = base * 0.075;
      const f = fitText(ctx, d.headline, d.lang, W - pad * 2, H - y - footH - pad * 0.5, base * (wide ? 0.085 : 0.064) * k);
      drawLines(ctx, f, pad, y, readable(t.ink, t.paper, 4.5));
      ctx.fillStyle = lum(t.paper) > 0.4 ? "#E5E7EB" : "rgba(255,255,255,.2)";
      ctx.fillRect(pad, H - footH - pad * 0.3, W - pad * 2, 2);
      footer(ctx, t, d, pad, H - footH / 2 - pad * 0.25, W - pad * 2, base * 0.03, readable(t.primary, t.paper), muted(t.paper));
      if (badge) chip(ctx, badge, pad, ph - base * 0.095, base * 0.036, t.primary, "#fff", d.lang);
      logo(ctx, t.logo, W, H, logoSize);
    }
  }
  return c;
}

/** Adds the sponsor strip under a finished card (the card grows by the strip's height). */
async function withSponsor(card: HTMLCanvasElement, sp: CardSponsor | null | undefined, lang: "bn" | "en") {
  if (!sp || (!sp.image && !sp.text)) return card;
  const W = card.width;
  const sh = Math.round((W * 100) / 995);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = card.height + sh;
  const ctx = c.getContext("2d")!;
  ctx.drawImage(card, 0, 0);
  const img = await loadImage(await resolveRef(sp.image));
  if (img) {
    cover(ctx, img, 0, card.height, W, sh, ["#f3f4f6", "#e5e7eb"]);
  } else {
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(0, card.height, W, sh);
    ctx.fillStyle = "#E5E7EB";
    ctx.fillRect(0, card.height, W, 2);
    ctx.fillStyle = "#6B7280";
    ctx.font = smallFont(lang, sh * 0.2, 600);
    ctx.textBaseline = "middle";
    ctx.fillText(lang === "bn" ? "সৌজন্যে" : "Sponsored by", W * 0.04, card.height + sh / 2);
    ctx.fillStyle = "#111827";
    ctx.font = smallFont(lang, sh * 0.28, 700);
    const label = sp.text || sp.title || "";
    ctx.fillText(label.length > 70 ? `${label.slice(0, 69)}…` : label, W * 0.2, card.height + sh / 2);
  }
  return c;
}

export async function renderCard(tplIn: Partial<CardTemplate>, d: CardData): Promise<HTMLCanvasElement> {
  return withSponsor(await renderBase(tplIn, d), d.sponsor, d.lang);
}

/* ---------- person quote / comment card ---------- */

export type QuoteCard = { person: string; designation?: string; quote: string; photo?: string | null; lang: "bn" | "en"; theme?: "Dark" | "Red" | "Light"; size?: string; date?: string; footer?: string; sponsor?: CardSponsor | null };

export async function renderQuoteCard(q: QuoteCard): Promise<HTMLCanvasElement> {
  const { w: W, h: H } = CARD_SIZES[q.size ?? ""] ?? CARD_SIZES["Square 1080×1080"];
  await loadFonts();
  const img = await loadImage(await resolveRef(q.photo));
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const theme = q.theme ?? "Dark";
  const bg = theme === "Red" ? "#B00000" : theme === "Light" ? "#FFFFFF" : "#111827";
  const ink = theme === "Light" ? "#111111" : "#FFFFFF";
  const accent = theme === "Red" ? "#FFD400" : "#D40000";
  const base = Math.min(W, H);
  const pad = base * 0.07;
  const wide = W / H > 1.4;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  // Photo: right half on wide cards, bottom-right block otherwise, fading into the background.
  const pw = wide ? W * 0.42 : W * 0.5;
  const ph = wide ? H : H * 0.55;
  const px = W - pw;
  const py = H - ph;
  cover(ctx, img, px, py, pw, ph, theme === "Light" ? ["#e5e7eb", "#cbd5e1"] : ["#374151", "#1f2937"]);
  const g = ctx.createLinearGradient(px, 0, px + pw * 0.45, 0);
  g.addColorStop(0, bg);
  g.addColorStop(1, bg + "00");
  ctx.fillStyle = g;
  ctx.fillRect(px - 1, py, pw * 0.45 + 1, ph);
  if (!wide) {
    const g2 = ctx.createLinearGradient(0, py, 0, py + ph * 0.25);
    g2.addColorStop(0, bg);
    g2.addColorStop(1, bg + "00");
    ctx.fillStyle = g2;
    ctx.fillRect(px, py - 1, pw, ph * 0.25 + 1);
  }
  logo(ctx, "Top left", W, H, base * 0.13, theme === "Red" ? "#111827" : "#D40000");
  ctx.fillStyle = accent;
  ctx.font = `800 ${base * 0.22}px Georgia, serif`;
  ctx.textBaseline = "top";
  const qy = pad + base * 0.14;
  ctx.fillText("“", pad - base * 0.01, qy - base * 0.04);
  const tw = wide ? W * 0.54 - pad : W - pad * 2;
  const maxH = wide ? H - qy - base * 0.34 : H * 0.42;
  const f = fitText(ctx, q.quote, q.lang, tw, maxH, base * 0.068, 1.32);
  drawLines(ctx, f, pad, qy + base * 0.13, readable(ink, bg, 4.5));
  let y = qy + base * 0.13 + f.lines.length * f.lh + base * 0.04;
  ctx.fillStyle = accent;
  ctx.fillRect(pad, y, base * 0.1, base * 0.008);
  y += base * 0.03;
  ctx.fillStyle = readable(ink, bg);
  ctx.font = smallFont(q.lang, base * 0.04, 700);
  ctx.fillText(q.person, pad, y);
  if (q.designation) {
    ctx.fillStyle = muted(bg);
    ctx.font = smallFont(q.lang, base * 0.03, 500);
    ctx.fillText(q.designation, pad, y + base * 0.055);
  }
  ctx.textBaseline = "middle";
  ctx.font = smallFont(q.lang, base * 0.028, 700);
  ctx.fillStyle = readable(accent, bg);
  ctx.fillText(q.footer ?? "truenews.press", pad, H - pad * 0.7);
  if (q.date) {
    ctx.fillStyle = muted(bg);
    ctx.font = smallFont(q.lang, base * 0.026, 500);
    ctx.fillText(q.date, pad + base * 0.32, H - pad * 0.7);
  }
  return withSponsor(c, q.sponsor, q.lang);
}

/** Renders a card and returns a JPEG data URL (what gets posted). */
export async function cardDataUrl(t: Partial<CardTemplate>, d: CardData, quality = 0.9) {
  const c = await renderCard(t, d);
  return c.toDataURL("image/jpeg", quality);
}
