"use client";

// Reporter inbox engine (runs in the admin). Picks up messages that reporters
// sent on WhatsApp or Messenger, and for each one:
//   1. reads the photos (AI vision) and transcribes any video or voice note,
//   2. writes the full story package with AI (Claude, with ChatGPT taking over
//      automatically if Claude fails, or the other way round),
//   3. uses the reporter's photo (or a matching free photo),
//   4. edits the reporter's video into a branded news video (or makes a photo video),
//   5. Manual mode: sends the story for approval. Auto mode: publishes it when it
//      is safe (trusted reporter, no sensitive flags, not a held section), which
//      also posts it to social media with photocards and videos,
//   6. replies to the reporter (received → ready → published with the link).
import { saveStory } from "@/components/cms/ai-kit";
import { aiText, aiTranscribe, aiVoice, autoPhoto } from "@/lib/ai/client";
import { NEVER_AUTO_PUBLISH_SECTIONS } from "@/lib/ai/config";
import { putFile } from "@/lib/blobstore";
import { storyLink } from "@/lib/social/client";
import type { Rec } from "@/lib/store";
import { data } from "@/lib/store/client";
import { renderNewsVideo, type Seg } from "./video";

export type InboxSettings = {
  mode: "manual" | "auto";
  autoProcess: boolean;
  video: "reporter" | "all" | "none";
  format: "vertical" | "landscape";
  holdSections: string[];
  reply: boolean;
  edition: "auto" | "bn" | "en";
  /** Messages from the same reporter within this many minutes join one thread (0 = never). */
  groupMinutes: number;
  /** After the last message of a thread, wait this long before the AI starts (reporters send text, then photos). */
  waitMinutes: number;
};
export const DEFAULT_INBOX: InboxSettings = { mode: "manual", autoProcess: true, video: "reporter", format: "vertical", holdSections: [...NEVER_AUTO_PUBLISH_SECTIONS], reply: true, edition: "auto", groupMinutes: 10, waitMinutes: 2 };
const KEY = "tn:inbox-settings";
const CURSOR = "tn:inbox:cursor";

export function loadInbox(): InboxSettings {
  try {
    return { ...DEFAULT_INBOX, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
  } catch {
    return DEFAULT_INBOX;
  }
}
export function saveInbox(s: InboxSettings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}

export type Media = { url: string; type: "image" | "video" | "audio" | "file"; mime: string; name?: string };
export type InboxStatus = { whatsapp: boolean; messenger: boolean; verifyToken: boolean; signed: boolean; blob: boolean; transcription: boolean };

export type Part = { id: string; at: string; text: string; media: Media[] };
/** The messages of a thread, oldest first. Older records without a thread show as one message. */
export function partsOf(t: Rec): Part[] {
  try {
    const p = JSON.parse(String(t.parts || "null")) as Part[] | null;
    if (Array.isArray(p) && p.length) return p;
  } catch {
    /* fall through */
  }
  return [{ id: String(t.tipId ?? t.id), at: String(t.receivedAt ?? ""), text: String(t.text ?? ""), media: mediaOf(t) }];
}
const joinText = (parts: Part[]) => parts.map((p) => p.text).filter(Boolean).join("\n\n");
const tipIdsOf = (t: Rec) => [...new Set([String(t.tipId ?? ""), ...(Array.isArray(t.tipIds) ? (t.tipIds as string[]) : [])].filter(Boolean))];

export const mediaOf = (t: Rec): Media[] => {
  try {
    return JSON.parse(String(t.media || "[]"));
  } catch {
    return [];
  }
};
/** Same-origin address for stored media, so the browser can draw and edit it. */
export const viewUrl = (u: string) => (/^https:\/\/[^/]+\.blob\.vercel-storage\.com\//.test(u) ? `/api/admin/media?url=${encodeURIComponent(u)}` : u);
const digits = (s: unknown) => String(s ?? "").replace(/\D/g, "");

export function findReporter(t: Rec, authors: Rec[]) {
  if (t.reporter) return authors.find((a) => a.id === t.reporter);
  const d = digits(t.from);
  return authors.find((a) => (d && digits(a.whatsapp).endsWith(d.slice(-10)) && d.length >= 10) || (t.from && a.messengerId === t.from));
}

/** Fetches new messages from the server inbox into the admin's list. */
type ImportResult = { added: number; status: InboxStatus | null };
let importChain: Promise<unknown> = Promise.resolve();

/**
 * Brings new reporter messages into the inbox. The page and the background runner can both ask at
 * once, so the runs are queued one after another: two runs working on the same message at the same
 * time would save it twice or leave it out of its thread.
 */
export function importTips(): Promise<ImportResult> {
  const run = importChain.then(() => importTipsNow());
  importChain = run.catch(() => undefined);
  return run;
}

async function importTipsNow(): Promise<ImportResult> {
  let since = "";
  try {
    since = localStorage.getItem(CURSOR) ?? "";
  } catch {
    /* ignore */
  }
  const r = await fetch(`/api/admin/inbox?since=${encodeURIComponent(since)}`, { cache: "no-store" });
  if (!r.ok) return { added: 0, status: null };
  const j = (await r.json()) as { tips: { id: string; channel: string; from: string; fromName: string; text: string; media: Media[]; receivedAt: string; location?: { lat: number; lng: number; name?: string } }[]; status: InboxStatus };
  const authors = await data.list("authors");
  const s = loadInbox();
  let added = 0;
  for (const tip of j.tips) {
    const existing = await data.list("reporter-tips");
    if (existing.some((x) => tipIdsOf(x).includes(tip.id))) continue;
    const rep = findReporter({ id: "", createdAt: "", updatedAt: "", from: tip.from }, authors);
    const text = [tip.text, tip.location ? `Location: ${tip.location.name ?? ""} (${tip.location.lat}, ${tip.location.lng})` : ""].filter(Boolean).join("\n");
    const part: Part = { id: tip.id, at: tip.receivedAt, text, media: tip.media };
    // Messages from the same reporter close together (text, then photos, then a video) belong to one story.
    const when = Date.parse(tip.receivedAt);
    const thread = s.groupMinutes > 0 && tip.from
      ? existing.find((x) => x.status === "Received" && x.channel === tip.channel && x.from === tip.from && when - Date.parse(String(x.lastAt || x.receivedAt)) <= s.groupMinutes * 60_000 && when >= Date.parse(String(x.lastAt || x.receivedAt)) - 60_000)
      : undefined;
    if (thread) {
      const parts = [...partsOf(thread), part];
      const media = parts.flatMap((p) => p.media);
      await data.update("reporter-tips", thread.id, { parts: JSON.stringify(parts), text: joinText(parts), media: JSON.stringify(media), mediaCount: media.length, tipIds: [...tipIdsOf(thread), tip.id], lastAt: tip.receivedAt, fromName: rep?.name ?? thread.fromName ?? tip.fromName });
    } else {
      await data.create("reporter-tips", {
        tipId: tip.id, tipIds: [tip.id], parts: JSON.stringify([part]), lastAt: tip.receivedAt,
        summary: (tip.text || `${tip.media.length} file(s)`).split("\n")[0].slice(0, 120), channel: tip.channel, from: tip.from, fromName: rep?.name ?? tip.fromName, reporter: rep?.id ?? "",
        text, media: JSON.stringify(tip.media), mediaCount: tip.media.length, receivedAt: tip.receivedAt.slice(0, 16),
        // Unknown senders always wait for a person.
        mode: s.mode === "auto" && rep ? "Auto" : "Manual", status: "Received", log: "", storyIds: [],
      });
    }
    if (since < tip.receivedAt) since = tip.receivedAt;
    added++;
  }
  try {
    if (since) localStorage.setItem(CURSOR, since);
  } catch {
    /* ignore */
  }
  return { added, status: j.status };
}

export async function replyToReporter(t: Rec, text: string) {
  if (!t.from || !["WhatsApp", "Messenger"].includes(String(t.channel))) return { ok: false, note: "Simulated message: no reply sent." };
  const r = await fetch("/api/admin/inbox/reply", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ channel: t.channel, to: t.from, text }) });
  return r.json().catch(() => ({ ok: false }));
}

/** Small JPEG for the AI to look at (keeps requests small). */
async function shrink(src: string, max = 1280): Promise<string | null> {
  const img = await new Promise<HTMLImageElement | null>((res) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = () => res(null);
    i.src = viewUrl(src);
  });
  if (!img) return null;
  const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement("canvas");
  c.width = Math.round(img.naturalWidth * k);
  c.height = Math.round(img.naturalHeight * k);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.82);
}

async function uploadVideo(blob: Blob, name: string, online: boolean): Promise<string> {
  if (!online) return "";
  try {
    const { upload } = await import("@vercel/blob/client");
    const ext = blob.type.includes("mp4") ? "mp4" : "webm";
    const r = await upload(`videos/${name}.${ext}`, blob, { access: "public", handleUploadUrl: "/api/admin/blob-upload", contentType: blob.type });
    return r.url;
  } catch {
    return "";
  }
}

let busy = false;
export const isBusy = () => busy;

export type RunOptions = {
  onStep?: (s: string, p?: number) => void;
  online?: boolean;
  /** Which AI writes first (the other is the fallback). */
  provider?: "anthropic" | "openai";
  /** The editor's own instructions for this run, e.g. "keep it under 150 words, lead with the casualties". */
  instructions?: string;
  section?: string;
  lang?: "auto" | "bn" | "en";
  video?: "reporter" | "all" | "none";
  length?: "short" | "medium" | "long";
  /** An editor asked for this run: the story is always a draft for approval, never auto-published. */
  forceManual?: boolean;
};

/** Turns one reporter message (the whole thread) into a story (and video). Can be run again on any message. */
export async function processTip(tipIn: Rec, opts: RunOptions = {}) {
  const lines: string[] = [];
  const step = (x: string, p?: number) => {
    lines.push(`${new Date().toLocaleTimeString("en-GB")} ${x}`);
    opts.onStep?.(x, p);
  };
  const tip = (await data.list("reporter-tips")).find((x) => x.id === tipIn.id) ?? tipIn;
  if (tip.status === "Processing") return;
  await data.update("reporter-tips", tip.id, { status: "Processing" });
  try {
    const s = loadInbox();
    const authors = await data.list("authors");
    const rep = findReporter(tip, authors);
    const name = String(rep?.name ?? tip.fromName ?? "প্রতিনিধি");
    const media = mediaOf(tip);
    const images = media.filter((m) => m.type === "image");
    const clip = media.find((m) => m.type === "video") ?? null;
    const voice = media.find((m) => m.type === "audio") ?? null;
    const text = String(tip.text ?? "");
    const want = opts.lang && opts.lang !== "auto" ? opts.lang : s.edition;
    const lang: "bn" | "en" = want !== "auto" ? want : /[ঀ-৿]/.test(text) || !/[a-z]{4}/i.test(text) ? "bn" : "en";
    const videoMode = opts.video ?? s.video;
    const instructions = (opts.instructions ?? "").trim();
    if (instructions) step(`Editor's instructions: ${instructions}`);
    if (partsOf(tip).length > 1) step(`Using all ${partsOf(tip).length} messages in this thread.`);

    // 1. Speech in the video or voice note.
    let transcript = "";
    let segments: Seg[] = [];
    const speech = clip ?? voice;
    if (speech) {
      step("Transcribing the reporter's video / voice note…", 0.1);
      try {
        const t = await aiTranscribe(speech.url, lang, `Transcript: ${String(tip.summary).slice(0, 50)}`);
        transcript = t.text;
        segments = t.segments;
        step(t.meta.demo ? "Transcript (sample, demo mode)." : `Transcript ready (${t.meta.model}).`);
      } catch (e) {
        step(`Transcript skipped: ${e instanceof Error ? e.message : "error"}`);
      }
    }

    // 2. The story, written by AI from the message, the transcript and the photos.
    step("Writing the story with AI…", 0.25);
    const look = (await Promise.all(images.slice(0, 3).map((m) => (m.url.startsWith("https://") ? Promise.resolve(m.url) : shrink(m.url))))).filter(Boolean) as string[];
    // The reporter's own words come first (they carry the facts); instructions follow.
    const brief = [
      text,
      transcript ? `What the reporter says in the video / voice note: ${transcript}` : "",
      instructions ? `(Editor's instructions for this story, follow them while staying within the facts above: ${instructions})` : "",
      `(Note for the AI: a reporter sent this to the newsroom by ${tip.channel}. Write the story using only these facts; where something is unclear, write around it and list it under claims to verify.${look.length ? ` ${look.length} photo(s) from the reporter are attached: describe only what is visible and do not identify people from their faces.` : ""})`,
    ].filter(Boolean).join("\n\n");
    const sources = `${name} (${tip.channel}, ${String(tip.receivedAt).replace("T", " ")})`;
    const r = await aiText("article", { language: lang, brief, sources, length: opts.length ?? "medium", ...(opts.section ? { section: opts.section } : {}) }, { images: look, provider: opts.provider, title: `Reporter story: ${String(tip.summary).slice(0, 60)}` });
    const art = r.output;
    step(`Story written by ${r.meta.provider}${r.meta.note?.startsWith("Fallback") ? ` (${r.meta.note})` : ""}.`, 0.45);

    // 3. Picture: the reporter's own photo first.
    let pic = { imageRef: "", imageAlt: art.imageAlt, imageCredit: "" };
    if (images[0]) {
      pic = { imageRef: images[0].url.startsWith("data:") ? await putFile(images[0].url) : images[0].url, imageAlt: art.imageAlt, imageCredit: lang === "bn" ? `ছবি: ${name}` : `Photo: ${name}` };
      step("Using the reporter's photo.");
    } else {
      const p = await autoPhoto({ query: art.photoQuery, title: art.headline, section: art.section, tags: art.tags, summary: art.standfirst, lang });
      if (p) pic = p;
      step("No photo sent: a matching free photo was attached.");
    }

    // 4. Video.
    let videoRef = "";
    let videoUrl = "";
    if (videoMode !== "none" && (clip || videoMode === "all")) {
      step(clip ? "Editing the reporter's video (logo, headline, subtitles)…" : "Making a short photo video…", 0.55);
      let narration: Blob | null = null;
      if (!clip) {
        const v = await aiVoice([art.headline, art.standfirst, ...art.body.slice(0, 2)].join(". "), lang, `Video narration: ${art.headline}`).catch(() => null);
        narration = v?.blob ?? null;
      }
      const out = await renderNewsVideo({
        source: clip ? viewUrl(clip.url) : null,
        photos: images.length ? images.map((m) => viewUrl(m.url)) : pic.imageRef && !pic.imageRef.startsWith("idb:") ? [pic.imageRef.startsWith("stock:") ? `/images/stock/${pic.imageRef.slice(6)}.jpg` : viewUrl(pic.imageRef)] : [],
        headline: art.headline, kicker: art.kicker, credit: lang === "bn" ? `রিপোর্ট: ${name}` : `Report: ${name}`, lines: [art.standfirst, ...art.body.slice(0, 2)].filter(Boolean),
        subtitles: segments, narration, lang, format: s.format, maxSeconds: 120,
        onProgress: (p) => opts.onStep?.("Rendering the video…", 0.55 + p * 0.3),
      });
      videoRef = await putFile(out.blob);
      videoUrl = await uploadVideo(out.blob, `tip-${tip.id}`, !!opts.online);
      step(`Video ready (${out.seconds}s, ${out.mime})${videoUrl ? " and uploaded for YouTube and social media." : opts.online ? ", but the upload failed." : " (kept in this browser: connect Vercel Blob to post it)."}`);
    }

    // 5. Publish or wait for approval.
    const trusted = rep?.trust === "Auto-publish allowed";
    const holds: string[] = [];
    if (opts.forceManual) holds.push("generated on request: an editor checks it first");
    else if (tip.mode !== "Auto") holds.push("manual mode");
    if (tip.mode === "Auto" && !trusted) holds.push("reporter is not allowed to auto-publish");
    if (art.sensitivity.length) holds.push(`sensitive: ${art.sensitivity.join(", ")}`);
    if (art.confidence === "low") holds.push("AI confidence is low");
    if (s.holdSections.includes(art.section)) holds.push(`section “${art.section}” always needs an editor`);
    const auto = holds.length === 0;
    const story = await saveStory({
      title: art.headline, kicker: art.kicker, summary: art.standfirst, body: art.body, edition: lang, section: art.section, tags: art.tags, district: art.district, seoTitle: art.seoTitle, metaDescription: art.metaDescription, slug: art.slug,
      ...pic, sources, flags: art.sensitivity, status: auto ? "Published" : "Submitted", origin: "reporter",
    });
    await data.update("articles", story.id, {
      tipId: tip.id, reporters: [name], sourceLine: lang === "bn" ? `${name}` : name, createdBy: name, aiAssisted: true, type: videoRef ? "video" : "news",
      videoRef, videoUrl, photocardCaption: art.headline.length > 70 ? "" : art.headline, latest: true,
    });
    step(auto ? "Published automatically: social media posts follow." : `Waiting for approval (${holds.join("; ")}).`, 1);
    const storyIds = [...new Set([...(Array.isArray(tip.storyIds) ? (tip.storyIds as string[]) : []), story.id])];
    await data.update("reporter-tips", tip.id, { status: auto ? "Published" : "Ready for approval", story: story.id, storyIds, videoRef, videoUrl, transcript, provider: r.meta.provider, instructions, log: [String(tip.log ?? "") && storyIds.length > 1 ? `${tip.log}\n— run ${storyIds.length} —` : "", ...lines].filter(Boolean).join("\n"), mode: tip.mode });
    if (s.reply) {
      const msg = auto
        ? `✅ ট্রু নিউজ: আপনার খবর প্রকাশিত হয়েছে — ${art.headline}\n${storyLink({ ...story, edition: lang })}`
        : `📝 ট্রু নিউজ: খসড়া তৈরি — “${art.headline}”। এডিটর দেখে প্রকাশ করবেন।`;
      await replyToReporter(tip, msg);
      if (auto) await data.update("articles", story.id, { reporterNotifiedAt: new Date().toISOString() });
    }
    return story;
  } catch (e) {
    step(`Failed: ${e instanceof Error ? e.message : "error"}`);
    await data.update("reporter-tips", tip.id, { status: tip.story ? "Ready for approval" : "Failed", log: [String(tip.log ?? ""), ...lines].filter(Boolean).join("\n") });
    return null;
  }
}

/** Puts several messages together as one thread, so one story is made from all of them. */
export async function mergeTips(ids: string[]) {
  const all = await data.list("reporter-tips");
  const picked = ids.map((id) => all.find((x) => x.id === id)).filter(Boolean) as Rec[];
  if (picked.length < 2) throw new Error("Select at least two messages.");
  if (picked.some((x) => x.story || ["Processing", "Published"].includes(String(x.status)))) throw new Error("Only messages that have no story yet can be combined. Use “Generate…” on the message instead.");
  picked.sort((a, b) => String(a.receivedAt).localeCompare(String(b.receivedAt)));
  const [first, ...rest] = picked;
  const parts = picked.flatMap(partsOf).sort((a, b) => String(a.at).localeCompare(String(b.at)));
  const media = parts.flatMap((p) => p.media);
  await data.update("reporter-tips", first.id, {
    parts: JSON.stringify(parts), text: joinText(parts), media: JSON.stringify(media), mediaCount: media.length, tipIds: [...new Set(picked.flatMap(tipIdsOf))],
    lastAt: parts[parts.length - 1]?.at || first.receivedAt, status: "Received", fromName: first.fromName || rest.find((x) => x.fromName)?.fromName || "",
  });
  for (const r of rest) await data.remove("reporter-tips", r.id);
  return first.id;
}

/** Tells reporters when an editor publishes their story. */
export async function notifyPublished() {
  const [arts, tips] = await Promise.all([data.list("articles"), data.list("reporter-tips")]);
  for (const a of arts.filter((x) => x.tipId && x.status === "Published" && !x.reporterNotifiedAt)) {
    const t = tips.find((x) => x.tipId === a.tipId || x.id === a.tipId);
    await data.update("articles", a.id, { reporterNotifiedAt: new Date().toISOString() });
    if (!t) continue;
    if (t.status !== "Published") await data.update("reporter-tips", t.id, { status: "Published" });
    if (loadInbox().reply) await replyToReporter(t, `✅ ট্রু নিউজ: আপনার খবর প্রকাশিত হয়েছে — ${a.title}\n${storyLink(a)}`);
  }
}

/** Background loop while the admin is open: new messages every minute, processing, reporter notices. */
export function startInboxRunner(onStatus?: (s: InboxStatus | null) => void) {
  let tick = 0;
  let online = false;
  const run = async () => {
    if (busy) return;
    busy = true;
    try {
      if (tick % 3 === 0) {
        const r = await importTips().catch(() => ({ added: 0, status: null }));
        if (r.status) online = r.status.blob;
        onStatus?.(r.status);
      }
      tick++;
      if (loadInbox().autoProcess) {
        // Wait until the reporter has been quiet for a while (they often send text first, photos after).
        const quiet = loadInbox().waitMinutes * 60_000;
        const next = (await data.list("reporter-tips")).filter((t) => t.status === "Received" && Date.now() - Date.parse(String(t.lastAt || t.receivedAt)) >= quiet).sort((a, b) => String(a.receivedAt).localeCompare(String(b.receivedAt)))[0];
        if (next) await processTip(next, { online });
      }
      await notifyPublished();
    } finally {
      busy = false;
    }
  };
  const t = window.setInterval(run, 20_000);
  const first = window.setTimeout(run, 4000);
  return () => {
    window.clearInterval(t);
    window.clearTimeout(first);
  };
}
