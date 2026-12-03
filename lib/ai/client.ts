"use client";

// Browser helpers for the AI gateway. Every call is logged to "AI activity &
// costs", checked against the daily budget in AI settings, and works in demo
// mode until real API keys are connected on the server.
import { data } from "@/lib/store/client";
import { loadAiSettings, type Lang } from "./config";
import { TASK_LABEL, type TaskName, type TaskOutput, type TextInputT } from "./tasks";

export type AiMeta = { provider: string; model: string; tokensIn: number; tokensOut: number; cost: number; ms: number; demo: boolean; note?: string };
export type AiStatus = {
  providers: { anthropic: boolean; openai: boolean; elevenlabs: boolean };
  authEnabled: boolean;
  live: boolean;
  reason: string;
  models: Record<string, string>;
  dailyBudget: number;
};

export class AiCallError extends Error {
  constructor(message: string, public code = "error") {
    super(message);
  }
}

const FAST: TaskName[] = ["headlines", "summary", "seo", "tags", "social", "push", "moderate", "image_prompt", "ad_copy", "rewrite", "field"];

async function log(title: string, task: string, meta: Partial<AiMeta>, status: string, note = "") {
  try {
    await data.create("ai-jobs", {
      title: title.slice(0, 120), task, provider: meta.provider ?? "Demo", model: meta.model ?? "", tokensIn: meta.tokensIn ?? 0, tokensOut: meta.tokensOut ?? 0,
      cost: meta.cost ?? 0, ms: meta.ms ?? 0, status, user: currentUser(), note: note || meta.note || "",
    });
  } catch {
    /* logging must never break the action */
  }
}

function currentUser() {
  try {
    const s = JSON.parse(localStorage.getItem("tn:session") ?? "null");
    return s?.name ? `${s.name} (${s.role})` : "Admin";
  } catch {
    return "Admin";
  }
}

/** Sum of today's AI spend from the activity log. */
export async function spentToday(): Promise<number> {
  const day = new Date().toISOString().slice(0, 10);
  const jobs = await data.list("ai-jobs");
  return jobs.filter((j) => String(j.createdAt).slice(0, 10) === day).reduce((n, j) => n + Number(j.cost ?? 0), 0);
}

async function budgetGuard(title: string, task: string) {
  const s = loadAiSettings();
  const spent = await spentToday();
  if (spent >= s.dailyBudget) {
    await log(title, task, {}, "Blocked by policy", `Daily budget $${s.dailyBudget} reached`);
    throw new AiCallError(`Today's AI budget ($${s.dailyBudget}) is used up. Raise it in AI settings.`, "budget");
  }
}

async function readError(res: Response) {
  try {
    const j = await res.json();
    return new AiCallError(j.error ?? `Request failed (${res.status})`, j.code ?? String(res.status));
  } catch {
    return new AiCallError(`Request failed (${res.status})`);
  }
}

export async function aiStatus(): Promise<AiStatus | null> {
  try {
    const res = await fetch("/api/ai/status", { cache: "no-store" });
    return res.ok ? res.json() : null;
  } catch {
    return null;
  }
}

export async function aiText<T extends TaskName>(task: T, input: Partial<TextInputT>, opts: { title?: string; provider?: "anthropic" | "openai"; model?: string; images?: string[] } = {}): Promise<{ output: TaskOutput<T>; meta: AiMeta }> {
  const s = loadAiSettings();
  const provider = opts.provider ?? s.textProvider;
  const model = opts.model ?? (provider === "openai" ? s.openaiModel : FAST.includes(task) ? s.fastModel : s.claudeModel);
  const title = opts.title ?? `${TASK_LABEL[task]}: ${(input.brief || input.text || "").slice(0, 70)}`;
  await budgetGuard(title, TASK_LABEL[task]);
  const res = await fetch("/api/ai/text", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ task, input, provider, model, images: opts.images ?? [] }) });
  if (!res.ok) {
    const err = await readError(res);
    await log(title, TASK_LABEL[task], { provider: provider === "openai" ? "ChatGPT (OpenAI)" : "Claude (Anthropic)", model }, err.code === "refused" ? "Refused" : "Failed", err.message);
    throw err;
  }
  const j = (await res.json()) as { output: TaskOutput<T>; meta: AiMeta };
  await log(title, TASK_LABEL[task], j.meta, "Succeeded");
  return j;
}

export async function aiImage(prompt: string, size: "1536x1024" | "1024x1024" | "1024x1536", title = "Image"): Promise<{ dataUrl: string; meta: AiMeta }> {
  const s = loadAiSettings();
  await budgetGuard(title, "Image");
  const full = `${prompt}\nStyle: ${s.imageStyle}.${s.noRealPeopleImages ? " No real, identifiable people." : ""}`;
  const res = await fetch("/api/ai/image", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt: full, size }) });
  if (!res.ok) {
    const err = await readError(res);
    await log(title, "Image", { provider: "OpenAI Images" }, "Failed", err.message);
    throw err;
  }
  const j = await res.json();
  await log(title, "Image", j.meta, "Succeeded");
  return j;
}

/** Returns an MP3 blob (live) or null in demo mode, where speakDemo() reads the text aloud. */
export async function aiVoice(text: string, lang: Lang, title = "Voice"): Promise<{ blob: Blob | null; meta: AiMeta }> {
  const s = loadAiSettings();
  await budgetGuard(title, "Voice");
  const res = await fetch("/api/ai/voice", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, lang, provider: s.voiceProvider, voice: s.voiceId[lang] }) });
  if (!res.ok) {
    const err = await readError(res);
    await log(title, "Voice", { provider: s.voiceProvider === "elevenlabs" ? "ElevenLabs" : "OpenAI Voice" }, "Failed", err.message);
    throw err;
  }
  if ((res.headers.get("content-type") ?? "").includes("audio")) {
    const meta = JSON.parse(decodeURIComponent(res.headers.get("x-ai-meta") ?? "%7B%7D")) as AiMeta;
    await log(title, "Voice", meta, "Succeeded");
    return { blob: await res.blob(), meta };
  }
  const j = await res.json();
  await log(title, "Voice", j.meta, "Succeeded");
  return { blob: null, meta: j.meta };
}

export async function aiVideoClip(prompt: string, seconds: 4 | 8 | 12, size: "1280x720" | "720x1280", title = "Video clip"): Promise<{ id: string; demo: boolean; meta: AiMeta }> {
  await budgetGuard(title, "Video");
  const res = await fetch("/api/ai/video", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt, seconds, size }) });
  if (!res.ok) {
    const err = await readError(res);
    await log(title, "Video", { provider: "OpenAI Sora" }, "Failed", err.message);
    throw err;
  }
  const j = await res.json();
  await log(title, "Video", j.meta, "Succeeded");
  return { id: j.id, demo: !!j.demo, meta: j.meta };
}

export async function videoStatus(id: string): Promise<{ status: string; progress: number; error?: string; demo?: boolean }> {
  const res = await fetch(`/api/ai/video/${encodeURIComponent(id)}`, { cache: "no-store" });
  if (!res.ok) throw await readError(res);
  return res.json();
}

/** Demo voice: the browser's own text-to-speech. Returns a stop function. */
export function speakDemo(text: string, lang: Lang, onEnd?: () => void): () => void {
  const synth = window.speechSynthesis;
  if (!synth) {
    onEnd?.();
    return () => undefined;
  }
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang === "bn" ? "bn-BD" : "en-GB";
  const v = synth.getVoices().find((x) => x.lang.toLowerCase().startsWith(lang === "bn" ? "bn" : "en"));
  if (v) u.voice = v;
  u.onend = () => onEnd?.();
  synth.speak(u);
  return () => synth.cancel();
}

/* ---------- free photos (Unsplash, Pexels, built-in library) ---------- */

export type PhotoHit = { id: string; source: "library" | "unsplash" | "pexels"; thumb: string; ref: string; alt: string; credit: string; link: string; track?: string; width?: number; height?: number };
export type PhotoSearch = { results: PhotoHit[]; providers: { library: boolean; unsplash: boolean; pexels: boolean }; online: boolean; note: string; errors: string[] };

/** Search free photos. Falls back to the built-in library when offline or without keys. */
export async function findPhotos(q: string, opts: { lang?: Lang; source?: string; page?: number } = {}): Promise<PhotoSearch> {
  const sp = new URLSearchParams({ q, lang: opts.lang ?? "bn", source: opts.source ?? "all", page: String(opts.page ?? 1) });
  const res = await fetch(`/api/ai/photos?${sp}`);
  if (!res.ok) throw await readError(res);
  return res.json();
}

/** The story fields to save when an editor (or the AI) picks a photo. */
export function photoFields(hit: PhotoHit) {
  if (hit.track) fetch("/api/ai/photos", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ track: hit.track }) }).catch(() => {});
  return { imageRef: hit.ref, imageAlt: hit.alt, imageCredit: hit.credit };
}

/** Picks the best free photo for a story: online search first, then the built-in library. */
export async function autoPhoto(story: { query?: string; title: string; section?: string; tags?: string[]; summary?: string; lang: Lang }) {
  const { rankPhotos, STOCK_CREDIT } = await import("@/lib/photos");
  if (story.query?.trim()) {
    try {
      const r = await findPhotos(story.query, { lang: story.lang, source: "all" });
      const online = r.results.find((h) => h.source !== "library");
      if (online) return photoFields(online);
    } catch {
      /* fall back to the library */
    }
  }
  const best = rankPhotos({ title: [story.title, story.query].filter(Boolean).join(" "), section: story.section, tags: story.tags, summary: story.summary }, 1)[0];
  if (!best) return null;
  return { imageRef: `stock:${best.id}`, imageAlt: best.alt[story.lang], imageCredit: STOCK_CREDIT[story.lang] };
}

/** Speech to text for a reporter's video or voice note (OpenAI). Returns empty text in demo mode. */
export async function aiTranscribe(url: string, lang: Lang, title = "Transcription"): Promise<{ text: string; segments: { start: number; end: number; text: string }[]; meta: AiMeta }> {
  const res = await fetch("/api/ai/transcribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url, lang }) });
  if (!res.ok) {
    const err = await readError(res);
    await log(title, "Transcription", { provider: "OpenAI" }, "Failed", err.message);
    throw err;
  }
  const j = await res.json();
  await log(title, "Transcription", j.meta, "Succeeded");
  return j;
}
