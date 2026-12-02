import { NextResponse } from "next/server";
import { liveMode } from "@/lib/ai/server/gateway";
import { socialStatus } from "@/lib/social/server";

export const dynamic = "force-dynamic";

/** Which networks can be connected on this server. Never returns secrets. */
export async function GET() {
  const mode = await liveMode();
  return NextResponse.json({ ...socialStatus(), live: mode.live, reason: mode.why });
}
