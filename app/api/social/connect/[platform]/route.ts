import { NextResponse, type NextRequest } from "next/server";
import { liveMode } from "@/lib/ai/server/gateway";
import { PLATFORMS, type PlatformId } from "@/lib/social/platforms";
import { SocialError, authorizeUrl, canSeal, oauthReady, sealData } from "@/lib/social/server";

export const dynamic = "force-dynamic";
const OAUTH_COOKIE = "tn_social_oauth";

const b64url = (u: Uint8Array) => Buffer.from(u).toString("base64url");

/** Starts "Connect with Facebook / X / LinkedIn / Threads": sends the editor to the network's sign-in page. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ platform: string }> }) {
  const { platform } = await params;
  const back = new URL("/admin/social", req.nextUrl.origin);
  try {
    if (!(platform in PLATFORMS)) throw new SocialError("Unknown network.");
    const p = platform as PlatformId;
    if (!oauthReady(p)) throw new SocialError(`Add ${PLATFORMS[p].env.filter((e) => e !== "BLOB_READ_WRITE_TOKEN").join(" and ")} on the server to connect ${PLATFORMS[p].label}.`);
    if (!canSeal()) throw new SocialError("Set ADMIN_PASSWORD on the server first, so connections can be stored safely.");
    const mode = await liveMode();
    if (!mode.live) throw new SocialError(mode.why);
    const state = b64url(crypto.getRandomValues(new Uint8Array(16)));
    const verifier = b64url(crypto.getRandomValues(new Uint8Array(32)));
    const challenge = b64url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))));
    const res = NextResponse.redirect(authorizeUrl(p, req.nextUrl.origin, state, challenge));
    res.cookies.set(OAUTH_COOKIE, await sealData({ p, state, verifier, at: Date.now() }), { httpOnly: true, secure: req.nextUrl.protocol === "https:", sameSite: "lax", path: "/api/social", maxAge: 600 });
    return res;
  } catch (e) {
    back.hash = `error=${encodeURIComponent(e instanceof Error ? e.message : "Could not start sign-in.")}`;
    return NextResponse.redirect(back);
  }
}
