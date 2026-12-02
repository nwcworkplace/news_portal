"use client";

// News video maker that runs in the browser (canvas + MediaRecorder):
// • Reporter clip: adds the True News logo, a title card, a lower third with
//   the headline and reporter, subtitles from the transcript and an end card.
// • No clip: a short photo video (slow zoom) with the headline and key lines,
//   with the AI narration as sound when there is one.
// Output is MP4 when the browser can record it (Chrome), otherwise WebM.

export type Seg = { start: number; end: number; text: string };
export type VideoJob = {
  source?: string | null; // reporter video (same-origin, data: or blob: URL)
  photos?: string[];
  headline: string;
  kicker?: string;
  credit?: string; // e.g. "রিপোর্ট: কলাপাড়া প্রতিনিধি"
  lines?: string[]; // key lines for the photo video
  subtitles?: Seg[];
  narration?: Blob | null;
  lang: "bn" | "en";
  format: "vertical" | "landscape";
  maxSeconds?: number;
  onProgress?: (p: number) => void;
};

const RED = "#D40000";

function pickMime() {
  const types = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
  return types.find((t) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(t)) ?? "video/webm";
}

function loadImg(src: string): Promise<HTMLImageElement | null> {
  return new Promise((res) => {
    const i = new Image();
    if (/^https?:/.test(src) && !src.startsWith(location.origin)) i.crossOrigin = "anonymous";
    i.onload = () => res(i);
    i.onerror = () => res(null);
    i.src = src;
  });
}

function wrap(ctx: CanvasRenderingContext2D, text: string, w: number, maxLines: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const t = line ? `${line} ${word}` : word;
    if (ctx.measureText(t).width > w && line) {
      lines.push(line);
      line = word;
      if (lines.length === maxLines) break;
    } else line = t;
  }
  if (lines.length < maxLines && line) lines.push(line);
  if (lines.length === maxLines && words.join(" ").length > lines.join(" ").length + 2) lines[maxLines - 1] = `${lines[maxLines - 1].replace(/\s+\S*$/, "")}…`;
  return lines;
}

const font = (lang: "bn" | "en", px: number, w = 700) => (lang === "bn" ? `${w} ${px}px "Hind Siliguri", sans-serif` : `${w} ${px}px Inter, Arial, sans-serif`);

function cover(ctx: CanvasRenderingContext2D, src: CanvasImageSource, sw: number, sh: number, W: number, H: number, zoom = 1) {
  const r = Math.max(W / sw, H / sh) * zoom;
  const w = sw * r;
  const h = sh * r;
  ctx.drawImage(src, (W - w) / 2, (H - h) / 2, w, h);
}

function logo(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.fillStyle = RED;
  ctx.fillRect(x, y, s, s * 0.82);
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "alphabetic";
  ctx.font = `300 ${s * 0.3}px Outfit, Arial, sans-serif`;
  ctx.fillText("True", x + s * 0.11, y + s * 0.36);
  ctx.font = `800 ${s * 0.32}px Outfit, Arial, sans-serif`;
  ctx.fillText("News.", x + s * 0.11, y + s * 0.7);
}

function lowerThird(ctx: CanvasRenderingContext2D, j: VideoJob, W: number, H: number) {
  const pad = W * 0.05;
  const base = Math.min(W, H);
  ctx.font = font(j.lang, base * 0.052);
  const lines = wrap(ctx, j.headline, W - pad * 2, 2);
  const lh = base * 0.066;
  const boxH = lines.length * lh + base * 0.16;
  const y = H - boxH - (j.format === "vertical" ? H * 0.08 : pad * 0.5);
  ctx.fillStyle = "rgba(0,0,0,.72)";
  ctx.fillRect(0, y, W, boxH);
  ctx.fillStyle = RED;
  ctx.fillRect(0, y, W, base * 0.008);
  if (j.kicker) {
    ctx.font = font(j.lang, base * 0.03);
    const kw = ctx.measureText(j.kicker).width + base * 0.04;
    ctx.fillStyle = RED;
    ctx.fillRect(pad, y + base * 0.025, kw, base * 0.05);
    ctx.fillStyle = "#fff";
    ctx.textBaseline = "middle";
    ctx.fillText(j.kicker, pad + base * 0.02, y + base * 0.05);
  }
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "top";
  ctx.font = font(j.lang, base * 0.052);
  lines.forEach((l, i) => ctx.fillText(l, pad, y + base * 0.09 + i * lh));
  if (j.credit) {
    ctx.font = font(j.lang, base * 0.026, 500);
    ctx.fillStyle = "rgba(255,255,255,.8)";
    ctx.fillText(j.credit, pad, y + base * 0.1 + lines.length * lh);
  }
  return y;
}

function subtitle(ctx: CanvasRenderingContext2D, text: string, j: VideoJob, W: number, bottom: number) {
  if (!text) return;
  const base = Math.min(W, bottom);
  ctx.font = font(j.lang, base * 0.04, 600);
  const lines = wrap(ctx, text, W * 0.86, 2);
  const lh = base * 0.052;
  lines.forEach((l, i) => {
    const w = ctx.measureText(l).width + base * 0.03;
    const y = bottom - base * 0.03 - (lines.length - i) * lh;
    ctx.fillStyle = "rgba(0,0,0,.65)";
    ctx.fillRect((W - w) / 2, y - base * 0.005, w, lh);
    ctx.fillStyle = "#FFE45C";
    ctx.textBaseline = "top";
    ctx.fillText(l, (W - w) / 2 + base * 0.015, y + base * 0.004);
  });
}

function card(ctx: CanvasRenderingContext2D, j: VideoJob, W: number, H: number, kind: "intro" | "outro") {
  const base = Math.min(W, H);
  ctx.fillStyle = "#111827";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = RED;
  ctx.fillRect(0, H * 0.62, W, base * 0.012);
  logo(ctx, W / 2 - base * 0.12, H * 0.2, base * 0.24);
  ctx.textBaseline = "top";
  ctx.fillStyle = "#fff";
  if (kind === "intro") {
    ctx.font = font(j.lang, base * 0.055);
    wrap(ctx, j.headline, W * 0.84, 3).forEach((l, i) => {
      const w = ctx.measureText(l).width;
      ctx.fillText(l, (W - w) / 2, H * 0.42 + i * base * 0.07);
    });
  } else {
    ctx.font = font(j.lang, base * 0.05);
    const t = j.lang === "bn" ? "বিস্তারিত পড়ুন truenews.press" : "Full story at truenews.press";
    ctx.fillText(t, (W - ctx.measureText(t).width) / 2, H * 0.45);
  }
}

/** Renders the news video and returns it as a Blob. Plays in real time, so a 60-second clip takes about a minute. */
export async function renderNewsVideo(j: VideoJob): Promise<{ blob: Blob; mime: string; seconds: number }> {
  await document.fonts?.ready;
  const W = j.format === "vertical" ? 720 : 1280;
  const H = j.format === "vertical" ? 1280 : 720;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const ac = new AudioContext();
  const dest = ac.createMediaStreamDestination();
  const stream = new MediaStream([...c.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]);
  const mime = pickMime();
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 3_500_000 });
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const done = new Promise<void>((res) => (rec.onstop = () => res()));
  const INTRO = 1.6;
  const OUTRO = 2.2;
  const max = j.maxSeconds ?? 90;
  let total = 0;
  rec.start(500);
  // Timers (not animation frames) keep rendering going when the tab is in the background.
  const sleepFrame = () => new Promise((r) => setTimeout(r, 33));
  const run = async (seconds: number, draw: (t: number) => void) => {
    const t0 = performance.now();
    for (;;) {
      const t = (performance.now() - t0) / 1000;
      if (t >= seconds) break;
      draw(t);
      j.onProgress?.(Math.min(0.99, (total + t) / Math.max(1, total + seconds)));
      await sleepFrame();
    }
    total += seconds;
  };

  await run(INTRO, () => card(ctx, j, W, H, "intro"));

  if (j.source) {
    const v = document.createElement("video");
    v.src = j.source;
    v.playsInline = true;
    v.crossOrigin = "anonymous";
    await new Promise<void>((res, rej) => { v.onloadeddata = () => res(); v.onerror = () => rej(new Error("The reporter's video could not be opened.")); });
    const src = ac.createMediaElementSource(v);
    src.connect(dest);
    const len = Math.min(max, Number.isFinite(v.duration) ? v.duration : max);
    await v.play();
    await run(len, () => {
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, W, H);
      cover(ctx, v, v.videoWidth || W, v.videoHeight || H, W, H);
      logo(ctx, W * 0.04, W * 0.04, Math.min(W, H) * 0.12);
      const top = lowerThird(ctx, j, W, H);
      const seg = j.subtitles?.find((s) => v.currentTime >= s.start && v.currentTime <= s.end);
      subtitle(ctx, seg?.text ?? "", j, W, top);
    });
    v.pause();
  } else {
    const imgs = (await Promise.all((j.photos ?? []).slice(0, 5).map(loadImg))).filter(Boolean) as HTMLImageElement[];
    let narrationSec = 0;
    if (j.narration) {
      const buf = await ac.decodeAudioData(await j.narration.arrayBuffer());
      const node = ac.createBufferSource();
      node.buffer = buf;
      node.connect(dest);
      node.start();
      narrationSec = buf.duration;
    }
    const lines = j.lines?.length ? j.lines : [j.headline];
    const len = Math.min(max, Math.max(narrationSec + 0.5, lines.length * 4, 8));
    await run(len, (t) => {
      const k = imgs.length ? Math.floor((t / len) * imgs.length) : 0;
      ctx.fillStyle = "#1f2937";
      ctx.fillRect(0, 0, W, H);
      const img = imgs[k];
      if (img) cover(ctx, img, img.naturalWidth, img.naturalHeight, W, H, 1 + 0.08 * ((t / len) * imgs.length - k));
      logo(ctx, W * 0.04, W * 0.04, Math.min(W, H) * 0.12);
      const top = lowerThird(ctx, j, W, H);
      subtitle(ctx, lines[Math.min(lines.length - 1, Math.floor((t / len) * lines.length))], j, W, top);
    });
  }

  await run(OUTRO, () => card(ctx, j, W, H, "outro"));
  rec.stop();
  await done;
  await ac.close();
  j.onProgress?.(1);
  return { blob: new Blob(chunks, { type: mime.split(";")[0] }), mime: mime.split(";")[0], seconds: Math.round(total) };
}
