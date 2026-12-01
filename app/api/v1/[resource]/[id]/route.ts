import { NextResponse, type NextRequest } from "next/server";
import { getResource } from "@/lib/store";
import { serverStore } from "@/lib/store/server";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ resource: string; id: string }> };

export async function GET(_req: NextRequest, { params }: P) {
  const { resource, id } = await params;
  if (!getResource(resource)) return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
  const rec = serverStore.get(resource, id);
  return rec ? NextResponse.json({ data: rec }) : NextResponse.json({ error: "Not found" }, { status: 404 });
}

export async function PATCH(req: NextRequest, { params }: P) {
  const { resource, id } = await params;
  const r = getResource(resource);
  if (!r) return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
  if (r.readonly) return NextResponse.json({ error: "Read-only resource" }, { status: 405 });
  const patch = await req.json().catch(() => null);
  const rec = patch && serverStore.update(resource, id, patch);
  return rec ? NextResponse.json({ data: rec }) : NextResponse.json({ error: "Not found" }, { status: 404 });
}

export async function DELETE(_req: NextRequest, { params }: P) {
  const { resource, id } = await params;
  const r = getResource(resource);
  if (!r) return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
  if (r.readonly) return NextResponse.json({ error: "Read-only resource" }, { status: 405 });
  return serverStore.remove(resource, id) ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Not found" }, { status: 404 });
}
