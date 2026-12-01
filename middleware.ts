import { NextResponse, type NextRequest } from "next/server";

// Decision D2: the Bangla edition lives at the root (truenews.press/...) and the
// English edition under /en. Internally both render from app/(site)/[lang].
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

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
  matcher: ["/((?!admin|_next|api|favicon.ico|robots.txt|sitemap.xml|news-sitemap.xml|feed.xml|.*\\..*).*)"],
};
