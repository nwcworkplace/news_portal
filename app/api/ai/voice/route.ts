import { NextResponse, type NextRequest } from "next/server";
import { elevenSpeech } from "@/lib/ai/server/elevenlabs";
import { checkBudget, clientKey, liveMode, providers, rateLimit, recordSpend } from "@/lib/ai/server/gateway";
import { openaiSpeech } from "@/lib/ai/server/openai";
import { AiError } from "@/lib/ai/server/types";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** Returns MP3 audio (live) or { demo: true } so the browser reads it with its own voice. */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const text = String(body.text ?? "").trim().slice(0, 20000);
    const lang = body.lang === "en" ? "en" : "bn";
    const provider = body.provider === "elevenlabs" ? "elevenlabs" : body.provider === "browser" ? "browser" : "openai";
    if (!text) return NextResponse.json({ error: "Nothing to read.", code: "bad_request" }, { status: 400 });
    const mode = await liveMode();
    const p = providers();
    const ok = provider === "openai" ? p.openai : provider === "elevenlabs" ? p.elevenlabs : false;
    if (!mode.live || !ok) {
      return NextResponse.json({ demo: true, meta: { provider: "Demo", model: "browser speech", tokensIn: 0, tokensOut: 0, cost: 0, ms: 50, demo: true, note: provider === "browser" ? "Browser voice selected." : ok ? mode.why : `No ${provider === "elevenlabs" ? "ELEVENLABS_API_KEY" : "OPENAI_API_KEY"} on the server.` } });
    }
    rateLimit(`voice:${clientKey(req)}`, 30, 10 * 60_000);
    checkBudget();
    const r = provider === "elevenlabs" ? await elevenSpeech(text, String(body.voice ?? "")) : await openaiSpeech(text, String(body.voice ?? "alloy"), lang);
    recordSpend(r.meta.cost);
    return new NextResponse(new Uint8Array(r.audio), { headers: { "Content-Type": "audio/mpeg", "X-AI-Meta": encodeURIComponent(JSON.stringify(r.meta)) } });
  } catch (e) {
    const err = e instanceof AiError ? e : new AiError(e instanceof Error ? e.message : "Unknown error");
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
  }
}
