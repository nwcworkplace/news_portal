import { NextResponse, type NextRequest } from "next/server";
import { PLATFORMS, type PlatformId } from "@/lib/social/platforms";
import { SocialError, finishOAuth, unsealData } from "@/lib/social/server";

export const dynamic = "force-dynamic";
const OAUTH_COOKIE = "tn_social_oauth";

/**
 * The network sends the editor back here after sign-in. We swap the code for
 * tokens, find every Page / account they can post to, seal the tokens and hand
 * the sealed list to the admin in the URL fragment (never sent to any server).
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ platform: string }> }) {
  const { platform } = await params;
  const back = new URL("/admin/social", req.nextUrl.origin);
  try {
    if (!(platform in PLATFORMS)) throw new SocialError("Unknown network.");
    const err = req.nextUrl.searchParams.get("error_description") || req.nextUrl.searchParams.get("error");
    if (err) throw new SocialError(`Sign-in was cancelled or refused: ${err}`);
    const cookie = req.cookies.get(OAUTH_COOKIE)?.value;
    if (!cookie) throw new SocialError("Sign-in expired. Try Connect again.");
    const st = await unsealData<{ p: string; state: string; verifier: string; at: number }>(cookie);
    const state = req.nextUrl.searchParams.get("state");
    const p = platform as PlatformId;
    const samePlatform = st.p === p || (st.p === "instagram" && p === "facebook") || (st.p === "facebook" && p === "instagram");
    if (!samePlatform || st.state !== state || Date.now() - st.at > 600_000) throw new SocialError("Sign-in check failed (state mismatch). Try again.");
    const code = req.nextUrl.searchParams.get("code");
    if (!code) throw new SocialError("No sign-in code returned.");
    const found = await finishOAuth(p, code, req.nextUrl.origin, st.verifier);
    back.hash = `connected=${Buffer.from(JSON.stringify(found)).toString("base64url")}`;
  } catch (e) {
    back.hash = `error=${encodeURIComponent(e instanceof Error ? e.message : "Sign-in failed.")}`;
  }
  const res = NextResponse.redirect(back);
  res.cookies.set(OAUTH_COOKIE, "", { path: "/api/social", maxAge: 0 });
  return res;
}
