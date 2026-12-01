import { articlePath, byLang } from "@/lib/data";
import { href } from "@/lib/i18n";

// RSS feed for the Bangla edition. Per-edition and per-category feeds follow the same pattern.
export const dynamic = "force-static";

export function GET() {
  const items = byLang("bn")
    .slice(0, 30)
    .map((a) => {
      const link = `https://truenews.press${href("bn", articlePath(a))}`;
      return `<item><title>${esc(a.title)}</title><link>${link}</link><guid>${link}</guid><pubDate>${new Date(a.published).toUTCString()}</pubDate><description>${esc(a.summary)}</description></item>`;
    })
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>ট্রু নিউজ</title><link>https://truenews.press</link><description>True News, Bangla edition</description><language>bn</language>${items}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}

function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
