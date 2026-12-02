import { NextResponse, type NextRequest } from "next/server";
import { clientKey, liveMode, rateLimit } from "@/lib/ai/server/gateway";
import { PLATFORMS, fitCaption, type PlatformId } from "@/lib/social/platforms";
import { SocialError, publishVideo } from "@/lib/social/server";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** POST { platform, sealed, videoUrl, title, caption, link, linkPlacement, tags, privacy, lang } — posts a video. Demo accounts are simulated. */
export async function POST(req: NextRequest) {
  try {
    const b = await req.json().catch(() => ({}));
    if (!(b.platform in PLATFORMS)) throw new SocialError("Unknown network.");
    const p = PLATFORMS[b.platform as PlatformId];
    if (!p.video) throw new SocialError("This network does not take videos here.", 400, "no_video");
    const mode = await liveMode();
    if (!b.sealed || !mode.live) return NextResponse.json({ simulated: true, id: `demo-${Date.now()}`, url: "", note: !b.sealed ? "Demo account: connect it to post for real." : `Simulated: ${mode.why}` });
    rateLimit(`social-video:${clientKey(req)}`, 30, 10 * 60_000);
    const r = await publishVideo({ platform: p.id, sealed: String(b.sealed), videoUrl: String(b.videoUrl ?? ""), title: String(b.title ?? "").slice(0, 200), caption: fitCaption(String(b.caption ?? ""), p.maxCaption - 60), link: String(b.link ?? ""), linkPlacement: String(b.linkPlacement ?? "In caption"), tags: Array.isArray(b.tags) ? b.tags.map(String) : [], privacy: ["public", "unlisted", "private"].includes(b.privacy) ? b.privacy : "public", lang: b.lang === "en" ? "en" : "bn" });
    return NextResponse.json({ simulated: false, ...r });
  } catch (e) {
    const err = e instanceof SocialError ? e : new SocialError(e instanceof Error ? e.message : "Video posting failed.", 500);
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
  }
}
