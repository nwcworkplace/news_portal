import { NextResponse, type NextRequest } from "next/server";
import { checkBudget, clientKey, liveMode, providers, rateLimit, recordSpend } from "@/lib/ai/server/gateway";
import { AiError } from "@/lib/ai/server/types";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const SAMPLE = {
  bn: "আমি এখন ঘটনাস্থলে আছি। স্থানীয়রা জানিয়েছেন, সকাল থেকে এখানে উদ্ধারকাজ চলছে। প্রশাসনের কর্মকর্তারা পরিস্থিতি পর্যবেক্ষণ করছেন। (নমুনা প্রতিলিপি)",
  en: "I am at the scene now. Local people say rescue work has been going on since the morning. Officials are monitoring the situation. (sample transcript)",
};

/**
 * POST { url, lang } → { text, segments } — speech to text for a reporter's video
 * or voice note with OpenAI (model OPENAI_STT_MODEL, default whisper-1, which also
 * returns timed segments used for subtitles). Demo transcript without a key.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const url = String(body.url ?? "");
    const lang = body.lang === "en" ? "en" : "bn";
    const mode = await liveMode();
    if (!mode.live || !providers().openai) {
      return NextResponse.json({ text: SAMPLE[lang], segments: [{ start: 0, end: 4, text: SAMPLE[lang] }], meta: { provider: "Demo", model: "demo", tokensIn: 0, tokensOut: 0, cost: 0, ms: 200, demo: true, note: providers().openai ? mode.why : "Add OPENAI_API_KEY for real transcripts." } });
    }
    if (!/^https:\/\//.test(url)) throw new AiError("The media must be at a public https address (connect Vercel Blob).", 400, "bad_request");
    rateLimit(`stt:${clientKey(req)}`, 20, 10 * 60_000);
    checkBudget(0.05);
    const started = Date.now();
    const media = await fetch(url);
    if (!media.ok) throw new AiError(`Could not read the media (${media.status}).`, 502, "provider");
    const blob = await media.blob();
    if (blob.size > 25 * 1024 * 1024) throw new AiError("The file is larger than 25 MB; trim it first.", 413, "too_long");
    const model = process.env.OPENAI_STT_MODEL || "whisper-1";
    const fd = new FormData();
    fd.append("file", blob, `media.${(blob.type.split("/")[1] || "mp4").split(";")[0]}`);
    fd.append("model", model);
    fd.append("language", lang);
    if (model === "whisper-1") fd.append("response_format", "verbose_json");
    const r = await fetch("https://api.openai.com/v1/audio/transcriptions", { method: "POST", headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` }, body: fd });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new AiError(`Transcription failed: ${j?.error?.message ?? r.status}`, 502, "provider");
    const segments = Array.isArray(j.segments) ? j.segments.map((s: { start: number; end: number; text: string }) => ({ start: s.start, end: s.end, text: String(s.text).trim() })) : [];
    const minutes = Number(j.duration ?? 60) / 60;
    const cost = minutes * 0.006;
    recordSpend(cost);
    return NextResponse.json({ text: String(j.text ?? ""), segments, meta: { provider: "OpenAI", model, tokensIn: 0, tokensOut: 0, cost, ms: Date.now() - started, demo: false } });
  } catch (e) {
    const err = e instanceof AiError ? e : new AiError(e instanceof Error ? e.message : "Transcription failed");
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
  }
}
