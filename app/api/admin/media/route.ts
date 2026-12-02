import { NextResponse, type NextRequest } from "next/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * GET ?url=… — serves a reporter's photo or video from Vercel Blob through this
 * site, so the browser video editor can draw it (no cross-origin limits).
 * Only Blob storage addresses are allowed (not an open proxy). Admin only.
 */
export async function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get("url") ?? "";
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return NextResponse.json({ error: "Bad address" }, { status: 400 });
  }
  if (u.protocol !== "https:" || !/\.blob\.vercel-storage\.com$/.test(u.hostname)) return NextResponse.json({ error: "Only stored media can be opened." }, { status: 400 });
  const r = await fetch(u, { headers: req.headers.get("range") ? { Range: req.headers.get("range")! } : {} });
  return new NextResponse(r.body, { status: r.status, headers: { "Content-Type": r.headers.get("content-type") ?? "application/octet-stream", ...(r.headers.get("content-length") ? { "Content-Length": r.headers.get("content-length")! } : {}), ...(r.headers.get("content-range") ? { "Content-Range": r.headers.get("content-range")! } : {}), "Accept-Ranges": "bytes", "Cache-Control": "private, max-age=3600" } });
}
