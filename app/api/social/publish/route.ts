import { NextResponse, type NextRequest } from "next/server";
import { clientKey, liveMode, rateLimit } from "@/lib/ai/server/gateway";
import { PLATFORMS, fitCaption, type PlatformId } from "@/lib/social/platforms";
import { SocialError, publish } from "@/lib/social/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * POST { platform, sealed, caption, image (JPEG data URL), alt, link, linkPlacement, title }
 * Posts one photocard. Demo accounts (no sealed token) and demo deployments are simulated.
 */
export async function POST(req: NextRequest) {
  try {
    const b = await req.json().catch(() => ({}));
    if (!(b.platform in PLATFORMS)) throw new SocialError("Unknown network.");
    const p = PLATFORMS[b.platform as PlatformId];
    const caption = fitCaption(String(b.caption ?? ""), p.maxCaption - (b.linkPlacement === "In caption" ? 30 : 0));
    const mode = await liveMode();
    if (!b.sealed || !mode.live) {
      return NextResponse.json({ simulated: true, id: `demo-${Date.now()}`, url: "", note: !b.sealed ? "Demo account: connect it to post for real." : `Simulated: ${mode.why}` });
    }
    const m = /^data:image\/(jpeg|jpg|png);base64,(.+)$/.exec(String(b.image ?? ""));
    if (!m) throw new SocialError("The photocard is missing.");
    const image = Buffer.from(m[2], "base64");
    if (image.length > 8 * 1024 * 1024) throw new SocialError("The photocard is larger than 8 MB.");
    rateLimit(`social:${clientKey(req)}`, 60, 10 * 60_000);
    const r = await publish({ platform: p.id, sealed: String(b.sealed), caption, image, alt: String(b.alt ?? "").slice(0, 1000), link: String(b.link ?? ""), linkPlacement: String(b.linkPlacement ?? "In caption"), title: String(b.title ?? "") });
    return NextResponse.json({ simulated: false, ...r });
  } catch (e) {
    const err = e instanceof SocialError ? e : new SocialError(e instanceof Error ? e.message : "Posting failed.", 500);
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
  }
}
