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
    const mode = await liveMode();
    const p = providers();
    const wantOpenAI = body?.provider === "openai";
    const usable = wantOpenAI ? p.openai : p.anthropic;
    if (!mode.live || !usable) {
      return NextResponse.json({ output: demoText(task, input), meta: { provider: "Demo", model: "demo", tokensIn: 0, tokensOut: 0, cost: 0, ms: 300, demo: true, note: !usable ? `No ${wantOpenAI ? "OPENAI_API_KEY" : "ANTHROPIC_API_KEY"} on the server.` : mode.why } });
    }
    rateLimit(`text:${clientKey(req)}`, 60, 10 * 60_000);
    checkBudget();
    const result = wantOpenAI ? await openaiText(task, input, body?.model) : await claudeText(task, input, body?.model);
    recordSpend(result.meta.cost);
    return NextResponse.json(result);
  } catch (e) {
    const err = e instanceof AiError ? e : new AiError(e instanceof Error ? e.message : "Unknown error");
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
  }
}
