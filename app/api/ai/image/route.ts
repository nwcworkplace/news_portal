import { NextResponse, type NextRequest } from "next/server";
import { demoImage } from "@/lib/ai/demo";
import { checkBudget, clientKey, liveMode, providers, rateLimit, recordSpend } from "@/lib/ai/server/gateway";
import { openaiImage } from "@/lib/ai/server/openai";
import { AiError } from "@/lib/ai/server/types";

export const dynamic = "force-dynamic";
export const maxDuration = 300;
const SIZES = ["1536x1024", "1024x1024", "1024x1536"];
// Guardrail added to every prompt: illustrations only, no real people, no fake news photos.
const SAFE = "Editorial illustration for a news website. Do not depict real, identifiable people, logos or readable text. Must not look like a news photograph of a real event.";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const prompt = String(body.prompt ?? "").slice(0, 3000).trim();
    const size = SIZES.includes(body.size) ? body.size : "1536x1024";
    if (!prompt) return NextResponse.json({ error: "Write a prompt first.", code: "bad_request" }, { status: 400 });
    const mode = await liveMode();
    if (!mode.live || !providers().openai) {
      return NextResponse.json({ dataUrl: demoImage(prompt, size), meta: { provider: "Demo", model: "demo", tokensIn: 0, tokensOut: 0, cost: 0, ms: 200, demo: true, note: providers().openai ? mode.why : "No OPENAI_API_KEY on the server." } });
    }
    rateLimit(`image:${clientKey(req)}`, 20, 10 * 60_000);
    checkBudget(0.1);
    const r = await openaiImage(`${SAFE}\n\n${prompt}`, size);
    recordSpend(r.meta.cost);
    return NextResponse.json(r);
  } catch (e) {
    const err = e instanceof AiError ? e : new AiError(e instanceof Error ? e.message : "Unknown error");
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
  }
}
