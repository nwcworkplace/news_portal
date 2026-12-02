import { NextResponse, type NextRequest } from "next/server";
import { demoText } from "@/lib/ai/demo";
import { claudeText } from "@/lib/ai/server/anthropic";
import { checkBudget, clientKey, liveMode, providers, rateLimit, recordSpend } from "@/lib/ai/server/gateway";
import { openaiText } from "@/lib/ai/server/openai";
import { AiError } from "@/lib/ai/server/types";
import { TASKS, TextInput, type TaskName } from "@/lib/ai/tasks";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const task = body?.task as TaskName;
    if (!TASKS.includes(task)) return NextResponse.json({ error: "Unknown task", code: "bad_request" }, { status: 400 });
    const input = TextInput.parse({ ...(body.input ?? {}), task });
    if ((input.text + input.brief + input.sources).length > 60_000) return NextResponse.json({ error: "Input is too long (60,000 characters max).", code: "too_long" }, { status: 413 });
    const images = Array.isArray(body?.images) ? (body.images as unknown[]).filter((u): u is string => typeof u === "string" && /^(https:\/\/|data:image\/)/.test(u)).slice(0, 4) : [];
    const mode = await liveMode();
    const p = providers();
    const wantOpenAI = body?.provider === "openai";
    const anyUsable = p.anthropic || p.openai;
    if (!mode.live || !anyUsable) {
      return NextResponse.json({ output: demoText(task, input), meta: { provider: "Demo", model: "demo", tokensIn: 0, tokensOut: 0, cost: 0, ms: 300, demo: true, note: !anyUsable ? "No ANTHROPIC_API_KEY or OPENAI_API_KEY on the server." : mode.why } });
    }
    rateLimit(`text:${clientKey(req)}`, 60, 10 * 60_000);
    checkBudget();
    // Try the chosen service first; if it is down, rate-limited or rejects the key, the other one takes over.
    const order: ("anthropic" | "openai")[] = (wantOpenAI ? ["openai", "anthropic"] : ["anthropic", "openai"]).filter((x) => p[x as "anthropic" | "openai"]) as ("anthropic" | "openai")[];
    let lastErr: AiError | null = null;
    for (const [i, prov] of order.entries()) {
      try {
        const result = prov === "openai" ? await openaiText(task, input, i === 0 ? body?.model : undefined, images) : await claudeText(task, input, i === 0 ? body?.model : undefined, images);
        recordSpend(result.meta.cost);
        if (i > 0 && lastErr) result.meta.note = `Fallback: ${order[0] === "openai" ? "ChatGPT" : "Claude"} failed (${lastErr.message}), so ${prov === "openai" ? "ChatGPT" : "Claude"} answered.`;
        return NextResponse.json(result);
      } catch (e) {
        lastErr = e instanceof AiError ? e : new AiError(e instanceof Error ? e.message : "Unknown error");
        // Do not retry requests that are wrong in themselves (bad input, refusal on content grounds).
        if (["bad_request", "too_long"].includes(lastErr.code)) break;
      }
    }
    throw lastErr ?? new AiError("No AI service answered.");
  } catch (e) {
    const err = e instanceof AiError ? e : new AiError(e instanceof Error ? e.message : "Unknown error");
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
  }
}
