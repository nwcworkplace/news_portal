import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, authEnabled, verifySession } from "@/lib/auth";

// Readers may create these through the public website (comments, sign-ups, tips…).
// Every other write to /api/v1 needs a signed-in admin once ADMIN_PASSWORD is set.
// Self-serve ad bookings arrive as Prospect / Pending approval / Pending review and do nothing until staff approve them.
const PUBLIC_WRITES = new Set(["comments", "subscribers", "submissions", "complaints", "tickets", "job-applications", "registrations", "classifieds", "businesses", "readers", "advertisers", "ad-campaigns", "ad-creatives", "crm-leads"]);

// Readable only by signed-in staff (social accounts hold sealed access tokens).
const PRIVATE_READS = new Set(["social-accounts", "api-keys", "audit", "staff", "integrations", "webhooks", "backups"]);

async function guard(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (!authEnabled()) return NextResponse.next(); // Demo mode: open, and AI stays in demo.
  if (pathname === "/admin/login" || pathname.startsWith("/api/auth/")) return NextResponse.next();
  const ok = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
  if (ok) return NextResponse.next();

  if (pathname.startsWith("/admin")) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }
  if (pathname.startsWith("/api/admin/")) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  if (pathname.startsWith("/api/social/")) {
    // Connecting accounts and posting are admin-only. Sign-in redirects come back through the admin login.
    if (/^\/api\/social\/(connect|callback)\//.test(pathname)) {
      const url = req.nextUrl.clone();
      url.pathname = "/admin/login";
      url.search = "?next=/admin/social";
      return NextResponse.redirect(url);
    }
    return NextResponse.json({ error: "Sign in to manage social media." }, { status: 401 });
  }
  if (pathname.startsWith("/api/ai/")) {
    // Status is public so the login screen can show which providers are connected.
    if (pathname === "/api/ai/status") return NextResponse.next();
    return NextResponse.json({ error: "Sign in to use AI." }, { status: 401 });
  }
  if (pathname.startsWith("/api/v1/")) {
    const resource = pathname.split("/")[3] ?? "";
    if (req.method === "GET" && !PRIVATE_READS.has(resource)) return NextResponse.next();
    if (req.method === "POST" && PUBLIC_WRITES.has(resource)) return NextResponse.next();
    return NextResponse.json({ error: "Sign in to change data." }, { status: 401 });
  }
  return NextResponse.next();
}

// Decision D2: the Bangla edition lives at the root (truenews.press/...) and the
// English edition under /en. Internally both render from app/(site)/[lang].
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/")) return guard(req);

  if (pathname === "/en" || pathname.startsWith("/en/")) return NextResponse.next();

  // Keep one canonical URL: /bn/... redirects to the root form.
  if (pathname === "/bn" || pathname.startsWith("/bn/")) {
    const url = req.nextUrl.clone();
    url.pathname = pathname.replace(/^\/bn/, "") || "/";
    return NextResponse.redirect(url, 308);
  }

  const url = req.nextUrl.clone();
  url.pathname = `/bn${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/admin/:path*", "/admin", "/api/:path*", "/((?!admin|_next|api|favicon.ico|robots.txt|sitemap.xml|news-sitemap.xml|feed.xml|manifest.webmanifest|.*\\..*).*)"],
};
