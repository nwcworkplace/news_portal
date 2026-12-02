import { NextResponse } from "next/server";
import { liveMode } from "@/lib/ai/server/gateway";
import { soraStatus } from "@/lib/ai/server/openai";
import { AiError } from "@/lib/ai/server/types";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (id.startsWith("demo-")) return NextResponse.json({ status: "completed", progress: 100, demo: true });
  try {
    if (!(await liveMode()).live) return NextResponse.json({ error: "Sign in to check live video jobs." }, { status: 401 });
    return NextResponse.json(await soraStatus(id));
  } catch (e) {
    const err = e instanceof AiError ? e : new AiError(e instanceof Error ? e.message : "Unknown error");
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
  }
}
