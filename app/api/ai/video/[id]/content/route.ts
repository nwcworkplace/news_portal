import { NextResponse } from "next/server";
import { liveMode } from "@/lib/ai/server/gateway";
import { soraContent } from "@/lib/ai/server/openai";
import { AiError } from "@/lib/ai/server/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Streams the finished MP4. Save it to your media storage (S3 / R2 / Vercel Blob) for publishing. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    if (!(await liveMode()).live) return NextResponse.json({ error: "Sign in to download live videos." }, { status: 401 });
    const res = await soraContent(id);
    return new NextResponse(res.body, { headers: { "Content-Type": "video/mp4", "Cache-Control": "private, max-age=3600" } });
  } catch (e) {
    const err = e instanceof AiError ? e : new AiError(e instanceof Error ? e.message : "Unknown error");
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
  }
}
