import { NextResponse, type NextRequest } from "next/server";
import { clientKey, liveMode, rateLimit } from "@/lib/ai/server/gateway";
import { AiError } from "@/lib/ai/server/types";
import { libraryHits, pexelsSearch, photoProviders, unsplashSearch, unsplashTrack, type PhotoHit } from "@/lib/photos-server";

export const dynamic = "force-dynamic";

/**
 * GET /api/ai/photos?q=river+erosion&source=all|library|unsplash|pexels&lang=bn&page=1
 * Free photo search for editors. Online services are used only when the caller
 * gets live AI (signed in), so a public demo cannot use up your API quota.
 */
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const q = (sp.get("q") ?? "").slice(0, 100).trim();
  const lang = sp.get("lang") === "en" ? "en" : "bn";
  const page = Math.max(1, Math.min(20, Number(sp.get("page")) || 1));
  const source = sp.get("source") ?? "all";
  const providers = photoProviders();
  const mode = await liveMode();
  const online = mode.live && q.length > 0;
  const results: PhotoHit[] = [];
  const errors: string[] = [];
  try {
    if (online) rateLimit(`photos:${clientKey(req)}`, 60, 10 * 60_000);
    const jobs: Promise<PhotoHit[]>[] = [];
    if (online && providers.unsplash && (source === "all" || source === "unsplash")) jobs.push(unsplashSearch(q, page, lang));
    if (online && providers.pexels && (source === "all" || source === "pexels")) jobs.push(pexelsSearch(q, page, lang));
    for (const r of await Promise.allSettled(jobs)) {
      if (r.status === "fulfilled") results.push(...r.value);
      else errors.push(r.reason instanceof Error ? r.reason.message : "Search failed.");
    }
  } catch (e) {
    const err = e instanceof AiError ? e : new AiError(e instanceof Error ? e.message : "Search failed.");
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
  }
  if ((source === "all" || source === "library") && page === 1) results.push(...libraryHits(q, lang));
  return NextResponse.json({
    results,
    providers,
    online: mode.live,
    note: mode.live ? (providers.unsplash || providers.pexels ? "" : "Add UNSPLASH_ACCESS_KEY or PEXELS_API_KEY to search millions of free photos.") : `Built-in library only. ${mode.why}`,
    errors,
  });
}

/** POST { track } — records that an Unsplash photo was used. */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const mode = await liveMode();
  if (!mode.live || typeof body.track !== "string") return NextResponse.json({ ok: false });
  return NextResponse.json({ ok: await unsplashTrack(body.track).catch(() => false) });
}
