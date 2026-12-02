import { NextResponse, type NextRequest } from "next/server";
import { liveMode } from "@/lib/ai/server/gateway";
import { PLATFORMS, type PlatformId } from "@/lib/social/platforms";
import { SocialError, connectWithToken } from "@/lib/social/server";

export const dynamic = "force-dynamic";

/** POST { platform, token, externalId } → checks the token with the network and returns the sealed connection. */
export async function POST(req: NextRequest) {
  try {
    const b = await req.json().catch(() => ({}));
    if (!(b.platform in PLATFORMS)) throw new SocialError("Unknown network.");
    const mode = await liveMode();
    if (!mode.live) throw new SocialError(`${mode.why} Real accounts can be connected only by a signed-in admin.`, 403, "not_live");
    const found = await connectWithToken(b.platform as PlatformId, String(b.token ?? "").slice(0, 2000), String(b.externalId ?? "").slice(0, 200));
    return NextResponse.json({ account: found });
  } catch (e) {
    const err = e instanceof SocialError ? e : new SocialError(e instanceof Error ? e.message : "Could not connect.");
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
  }
}
