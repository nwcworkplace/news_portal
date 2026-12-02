import { NextResponse, type NextRequest } from "next/server";
import { checkBudget, clientKey, liveMode, providers, rateLimit, recordSpend } from "@/lib/ai/server/gateway";
import { soraCreate } from "@/lib/ai/server/openai";
import { AiError } from "@/lib/ai/server/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
const SIZES = ["1280x720", "720x1280"];
const SAFE = "News B-roll. No real, identifiable people, no logos, no readable text, nothing that could be mistaken for real footage of a news event.";

/** Starts an AI video clip job (OpenAI Sora). Demo mode answers with { demo: true }. */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const prompt = String(body.prompt ?? "").trim().slice(0, 2000);
    const seconds = [4, 8, 12].includes(Number(body.seconds)) ? Number(body.seconds) : 8;
    const size = SIZES.includes(body.size) ? body.size : "1280x720";
    if (!prompt) return NextResponse.json({ error: "Describe the clip first.", code: "bad_request" }, { status: 400 });
    const mode = await liveMode();
    if (!mode.live || !providers().openai) return NextResponse.json({ demo: true, id: `demo-${Date.now()}`, meta: { provider: "Demo", model: "demo", tokensIn: 0, tokensOut: 0, cost: 0, ms: 0, demo: true, note: providers().openai ? mode.why : "No OPENAI_API_KEY on the server." } });
    rateLimit(`video:${clientKey(req)}`, 6, 60 * 60_000);
    checkBudget(seconds * 0.1);
    const r = await soraCreate(`${SAFE}\n\n${prompt}`, seconds, size);
    recordSpend(r.meta.cost);
    return NextResponse.json(r);
  } catch (e) {
    const err = e instanceof AiError ? e : new AiError(e instanceof Error ? e.message : "Unknown error");
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
  }
}
