import "server-only";
import { z } from "zod";
import { IMAGE_COST, VIDEO_COST_PER_SECOND, VOICE_COST_PER_CHAR } from "../config";
import { SYSTEM, schemas, userPrompt, type TaskName, type TextInputT } from "../tasks";
import { AiError, type Meta, type TextResult } from "./types";

// ChatGPT / OpenAI: text (JSON mode), images, text-to-speech and Sora video.
// Model names come from environment variables so you can switch without code changes.
const BASE = "https://api.openai.com/v1";
export const openaiConfigured = () => !!process.env.OPENAI_API_KEY;
const headers = () => ({ Authorization: `Bearer ${process.env.OPENAI_API_KEY}` });

async function fail(res: Response, what: string): Promise<never> {
  let msg = `${what} failed (${res.status})`;
  try {
    const j = await res.json();
    if (j?.error?.message) msg = `${what}: ${j.error.message}`;
  } catch {
    /* not JSON */
  }
  throw new AiError(msg, res.status === 429 ? 429 : res.status === 401 ? 502 : 502, res.status === 429 ? "rate_limit" : "provider");
}

export async function openaiText(task: TaskName, input: TextInputT, model?: string, images: string[] = []): Promise<TextResult> {
  const m = model || process.env.OPENAI_TEXT_MODEL || "gpt-5";
  const started = Date.now();
  const schema = z.toJSONSchema(schemas[task]);
  const res = await fetch(`${BASE}/chat/completions`, {
    method: "POST",
    headers: { ...headers(), "Content-Type": "application/json" },
    body: JSON.stringify({
      model: m,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: `${SYSTEM}\n\nReply with one JSON object that matches this JSON Schema exactly:\n${JSON.stringify(schema)}` },
        { role: "user", content: images.length ? [{ type: "text", text: userPrompt(task, input) }, ...images.slice(0, 4).map((url) => ({ type: "image_url", image_url: { url } }))] : userPrompt(task, input) },
      ],
    }),
  });
  if (!res.ok) await fail(res, "ChatGPT");
  const j = await res.json();
  const content = j?.choices?.[0]?.message?.content;
  if (j?.choices?.[0]?.message?.refusal) throw new AiError(String(j.choices[0].message.refusal), 422, "refused");
  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new AiError("ChatGPT returned text that is not JSON.", 502, "invalid_output");
  }
  const check = schemas[task].safeParse(parsed);
  if (!check.success) throw new AiError("ChatGPT's answer did not match the expected format.", 502, "invalid_output");
  const meta: Meta = { provider: "ChatGPT (OpenAI)", model: j.model ?? m, tokensIn: j?.usage?.prompt_tokens ?? 0, tokensOut: j?.usage?.completion_tokens ?? 0, cost: 0, ms: Date.now() - started, demo: false, note: "Set OpenAI prices in lib/ai/config.ts to estimate cost." };
  return { output: check.data, meta };
}

export async function openaiImage(prompt: string, size: string): Promise<{ dataUrl: string; meta: Meta }> {
  const m = process.env.OPENAI_IMAGE_MODEL || "gpt-image-1";
  const started = Date.now();
  const res = await fetch(`${BASE}/images/generations`, {
    method: "POST",
    headers: { ...headers(), "Content-Type": "application/json" },
    body: JSON.stringify({ model: m, prompt, size, n: 1 }),
  });
  if (!res.ok) await fail(res, "Image generation");
  const j = await res.json();
  const b64 = j?.data?.[0]?.b64_json;
  const url = j?.data?.[0]?.url;
  if (!b64 && !url) throw new AiError("The image service returned no image.", 502, "invalid_output");
  return { dataUrl: b64 ? `data:image/png;base64,${b64}` : url, meta: { provider: "OpenAI Images", model: m, tokensIn: 0, tokensOut: 0, cost: IMAGE_COST[size] ?? 0.05, ms: Date.now() - started, demo: false } };
}

/** OpenAI text-to-speech. Long text is split into chunks and the MP3 parts are joined. */
export async function openaiSpeech(text: string, voice: string, lang: string): Promise<{ audio: Buffer; meta: Meta }> {
  const m = process.env.OPENAI_TTS_MODEL || "gpt-4o-mini-tts";
  const started = Date.now();
  const parts: Buffer[] = [];
  for (const chunk of chunkText(text, 3800)) {
    const res = await fetch(`${BASE}/audio/speech`, {
      method: "POST",
      headers: { ...headers(), "Content-Type": "application/json" },
      body: JSON.stringify({ model: m, voice: voice || "alloy", input: chunk, response_format: "mp3", instructions: lang === "bn" ? "Read in clear, neutral Bangladeshi Bangla like a news presenter." : "Read like a calm news presenter." }),
    });
    if (!res.ok) await fail(res, "Voice generation");
    parts.push(Buffer.from(await res.arrayBuffer()));
  }
  return { audio: Buffer.concat(parts), meta: { provider: "OpenAI Voice", model: m, tokensIn: 0, tokensOut: 0, cost: Math.round(text.length * VOICE_COST_PER_CHAR.openai * 10000) / 10000, ms: Date.now() - started, demo: false } };
}

/** Starts a Sora video job. Returns the provider's job id; poll soraStatus until it completes. */
export async function soraCreate(prompt: string, seconds: number, size: string): Promise<{ id: string; meta: Meta }> {
  const m = process.env.OPENAI_VIDEO_MODEL || "sora-2";
  const form = new FormData();
  form.set("model", m);
  form.set("prompt", prompt);
  form.set("seconds", String(seconds));
  form.set("size", size);
  const res = await fetch(`${BASE}/videos`, { method: "POST", headers: headers(), body: form });
  if (!res.ok) await fail(res, "Video generation");
  const j = await res.json();
  return { id: j.id, meta: { provider: "OpenAI Sora", model: m, tokensIn: 0, tokensOut: 0, cost: seconds * VIDEO_COST_PER_SECOND, ms: 0, demo: false } };
}

export async function soraStatus(id: string): Promise<{ status: string; progress: number; error?: string }> {
  const res = await fetch(`${BASE}/videos/${encodeURIComponent(id)}`, { headers: headers() });
  if (!res.ok) await fail(res, "Video status");
  const j = await res.json();
  return { status: j.status, progress: j.progress ?? 0, error: j.error?.message };
}

export async function soraContent(id: string): Promise<Response> {
  const res = await fetch(`${BASE}/videos/${encodeURIComponent(id)}/content`, { headers: headers() });
  if (!res.ok) await fail(res, "Video download");
  return res;
}

export function chunkText(text: string, max: number): string[] {
  const out: string[] = [];
  let cur = "";
  for (const s of text.split(/(?<=[.!?।])\s+/)) {
    if ((cur + " " + s).length > max && cur) {
      out.push(cur);
      cur = s;
    } else cur = cur ? `${cur} ${s}` : s;
  }
  if (cur) out.push(cur);
  return out.flatMap((c) => (c.length > max ? c.match(new RegExp(`.{1,${max}}`, "gs")) ?? [] : [c]));
}
