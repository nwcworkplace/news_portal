import { NextResponse } from "next/server";
import { authEnabled } from "@/lib/auth";
import { liveMode, providers } from "@/lib/ai/server/gateway";

export const dynamic = "force-dynamic";

/** Which providers are connected and whether this caller gets live AI. Never returns keys. */
export async function GET() {
  const mode = await liveMode();
  return NextResponse.json({
    providers: providers(),
    authEnabled: authEnabled(),
    live: mode.live,
    reason: mode.why,
    models: { openaiText: process.env.OPENAI_TEXT_MODEL || "gpt-5", image: process.env.OPENAI_IMAGE_MODEL || "gpt-image-1", tts: process.env.OPENAI_TTS_MODEL || "gpt-4o-mini-tts", video: process.env.OPENAI_VIDEO_MODEL || "sora-2", eleven: process.env.ELEVENLABS_MODEL || "eleven_multilingual_v2" },
    dailyBudget: Number(process.env.AI_DAILY_BUDGET_USD ?? 20),
  });
}
