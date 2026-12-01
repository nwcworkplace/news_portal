import { articlePath, articles } from "@/lib/data";
import { href } from "@/lib/i18n";

// Google News sitemap: articles from the last 48 hours, at most 1,000 URLs.
// Sponsored content is excluded. The template uses a fixed reference time so sample stories appear.
export const dynamic = "force-static";
const REFERENCE_NOW = new Date("2026-12-01T12:00:00+06:00").getTime();

export function GET() {
  const items = articles
    .filter((a) => a.type !== "sponsored" && REFERENCE_NOW - new Date(a.published).getTime() <= 48 * 3600 * 1000)
    .slice(0, 1000)
    .map(
      (a) => `  <url>
    <loc>https://truenews.press${href(a.lang, articlePath(a))}</loc>
    <news:news>
      <news:publication><news:name>True News</news:name><news:language>${a.lang}</news:language></news:publication>
      <news:publication_date>${a.published}</news:publication_date>
      <news:title>${escape(a.title)}</news:title>
    </news:news>
  </url>`,
    )
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${items}
</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}

function escape(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
