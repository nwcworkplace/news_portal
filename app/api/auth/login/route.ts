import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, SESSION_HOURS, authEnabled, createSession, passwordMatches } from "@/lib/auth";

const tries = new Map<string, number[]>();

export async function POST(req: NextRequest) {
  if (!authEnabled()) return NextResponse.json({ error: "Sign-in is not set up. Set ADMIN_PASSWORD on the server." }, { status: 400 });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const recent = (tries.get(ip) ?? []).filter((t) => now - t < 15 * 60_000);
  if (recent.length >= 10) return NextResponse.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
  const body = await req.json().catch(() => ({}));
  if (!(await passwordMatches(String(body.password ?? "")))) {
    tries.set(ip, [...recent, now]);
    return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  }
  tries.delete(ip);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, await createSession(String(body.name ?? "Admin")), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: SESSION_HOURS * 3600,
  });
  return res;
}
