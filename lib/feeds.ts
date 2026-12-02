// RSS 2.0 / Atom reader for "Pull news" (no extra dependencies).
export type FeedItem = { title: string; link: string; domain: string; published: string; summary: string };



const decode = (s: string) =>
  s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/\s+/g, " ").trim();
const tag = (block: string, name: string) => {
  const m = new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "i").exec(block);
  return m ? decode(m[1]) : "";
};

/** Reads RSS 2.0 and Atom feeds without extra dependencies. */
export function parseFeed(xml: string, domain: string): FeedItem[] {
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) ?? xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) ?? [];
  return blocks.slice(0, 30).map((b) => {
    const atomLink = /<link[^>]*href="([^"]+)"/i.exec(b)?.[1] ?? "";
    const date = tag(b, "pubDate") || tag(b, "published") || tag(b, "updated") || tag(b, "dc:date");
    const d = new Date(date);
    return {
      title: tag(b, "title").slice(0, 300),
      link: (tag(b, "link") || atomLink).slice(0, 1000),
      domain,
      published: Number.isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 16),
      summary: (tag(b, "description") || tag(b, "summary") || tag(b, "content")).slice(0, 600),
    };
  }).filter((i) => i.title && /^https?:\/\//.test(i.link));
}

