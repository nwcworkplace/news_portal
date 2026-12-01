import { NextResponse, type NextRequest } from "next/server";
import { getResource } from "@/lib/store";
import { serverStore } from "@/lib/store/server";

// REST contract for every resource: GET (list, ?q=&status=&limit=&offset=) and POST (create).
// In production, add authentication and per-role checks here (see lib/store can()).
export const dynamic = "force-dynamic";

type P = { params: Promise<{ resource: string }> };

export async function GET(req: NextRequest, { params }: P) {
  const { resource } = await params;
  if (!getResource(resource)) return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
  const sp = req.nextUrl.searchParams;
  const { total, rows } = serverStore.list(resource, {
    search: sp.get("q") ?? undefined,
    status: sp.get("status") ?? undefined,
    limit: Number(sp.get("limit") ?? 100),
    offset: Number(sp.get("offset") ?? 0),
  });
  return NextResponse.json({ data: rows, total });
}

export async function POST(req: NextRequest, { params }: P) {
  const { resource } = await params;
  const r = getResource(resource);
  if (!r) return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
  if (r.readonly) return NextResponse.json({ error: "Read-only resource" }, { status: 405 });
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "JSON body required" }, { status: 400 });
  const missing = r.fields.filter((f) => f.required && (body[f.key] === undefined || body[f.key] === "")).map((f) => f.key);
  if (missing.length) return NextResponse.json({ error: "Missing required fields", fields: missing }, { status: 422 });
  return NextResponse.json({ data: serverStore.create(resource, body) }, { status: 201 });
}
