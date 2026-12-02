import { NextResponse, type NextRequest } from "next/server";
import { clientKey, liveMode, rateLimit } from "@/lib/ai/server/gateway";
import { AiError } from "@/lib/ai/server/types";
import { parseFeed, type FeedItem } from "@/lib/feeds";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

type Item = FeedItem;

function safeUrl(raw: string) {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    throw new AiError("That is not a valid feed address.", 400, "bad_request");
  }
  if (!/^https?:$/.test(u.protocol)) throw new AiError("Only http and https feeds are allowed.", 400, "bad_request");
  const h = u.hostname.toLowerCase();
  // Never fetch internal addresses from the server.
  if (h === "localhost" || h.endsWith(".local") || h.endsWith(".internal") || /^(127\.|10\.|192\.168\.|169\.254\.|0\.|::1|fc|fd)/.test(h) || /^172\.(1[6-9]|2\d|3[01])\./.test(h)) throw new AiError("That address is not allowed.", 400, "bad_request");
  return u;
}

const SAMPLE = (domain: string): Item[] => [
  ["Coastal districts prepare shelters as cyclone signal rises (sample)", "Authorities said shelters were being opened in three districts."],
  ["Winter vegetable prices fall in city markets (sample)", "Traders said supply had improved this week."],
  ["University admission applications open next week (sample)", "The schedule will be published online."],
  ["Regional trade talks focus on new road links (sample)", "Officials discussed reopening border markets."],
].map(([title, summary], i) => ({ title, summary, domain, link: `https://${domain}/sample-${i + 1}`, published: new Date(Date.now() - i * 3600_000).toISOString().slice(0, 16) }));

/** POST { url } → the feed's latest items. Sample items when the caller does not have live access. */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const u = safeUrl(String(body.url ?? ""));
    const domain = u.hostname.replace(/^www\./, "");
    const mode = await liveMode();
    if (!mode.live) return NextResponse.json({ items: SAMPLE(domain), demo: true, note: mode.why });
    rateLimit(`pull:${clientKey(req)}`, 30, 10 * 60_000);
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 10_000);
    const r = await fetch(u, { headers: { "User-Agent": "TrueNewsBot/1.0 (+newsroom feed reader)", Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml" }, signal: ctrl.signal, redirect: "follow", cache: "no-store" }).finally(() => clearTimeout(t));
    if (!r.ok) throw new AiError(`The feed answered ${r.status}.`, 502, "provider_error");
    const text = (await r.text()).slice(0, 2_000_000);
    const items = parseFeed(text, domain);
    if (!items.length) throw new AiError("No news items found. Is this an RSS or Atom feed address?", 422, "bad_feed");
    return NextResponse.json({ items, demo: false });
  } catch (e) {
    const err = e instanceof AiError ? e : new AiError(e instanceof Error && e.name === "AbortError" ? "The feed took too long to answer." : "Could not read the feed.");
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
  }
}
