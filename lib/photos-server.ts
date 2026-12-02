import "server-only";
import { STOCK, searchStock, stockSrc } from "./photos";

// Free photo search for the admin. Both services are free for news use:
//   Unsplash License  https://unsplash.com/license   (key: UNSPLASH_ACCESS_KEY)
//   Pexels License    https://www.pexels.com/license (key: PEXELS_API_KEY)
// Keys stay on the server. Without a key the built-in library is searched.

export type PhotoHit = {
  id: string;
  source: "library" | "unsplash" | "pexels";
  /** Small preview for the picker. */
  thumb: string;
  /** What gets stored on the story: "stock:<id>" for the library, else a full https URL. */
  ref: string;
  alt: string;
  /** Caption credit, e.g. "Photo: Jane Doe / Unsplash". */
  credit: string;
  /** Photographer or photo page. */
  link: string;
  /** Unsplash asks apps to ping this when a photo is used. */
  track?: string;
  width?: number;
  height?: number;
};

const UTM = "utm_source=true_news&utm_medium=referral";

export function photoProviders() {
  return { library: true, unsplash: !!process.env.UNSPLASH_ACCESS_KEY, pexels: !!process.env.PEXELS_API_KEY };
}

export function libraryHits(q: string, lang: "bn" | "en"): PhotoHit[] {
  const found = q.trim() ? searchStock(q) : STOCK;
  return found.map((p) => ({
    id: `library-${p.id}`,
    source: "library",
    thumb: stockSrc(p.id),
    ref: `stock:${p.id}`,
    alt: p.alt[lang],
    credit: lang === "bn" ? "প্রতীকী ছবি: Unsplash" : "Symbolic image: Unsplash",
    link: `https://unsplash.com/photos/${p.unsplash}?${UTM}`,
    width: 1200,
    height: 800,
  }));
}

type UnsplashPhoto = {
  id: string;
  alt_description?: string | null;
  description?: string | null;
  width: number;
  height: number;
  urls: { regular: string; small: string };
  links: { html: string; download_location: string };
  user: { name: string; links: { html: string } };
};

export async function unsplashSearch(q: string, page: number, lang: "bn" | "en"): Promise<PhotoHit[]> {
  const key = process.env.UNSPLASH_ACCESS_KEY;
  if (!key) return [];
  const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(q)}&page=${page}&per_page=24&orientation=landscape&content_filter=high`;
  const r = await fetch(url, { headers: { Authorization: `Client-ID ${key}`, "Accept-Version": "v1" }, cache: "no-store" });
  if (!r.ok) throw new Error(`Unsplash search failed (${r.status}).`);
  const j = (await r.json()) as { results: UnsplashPhoto[] };
  return j.results.map((p) => ({
    id: `unsplash-${p.id}`,
    source: "unsplash",
    thumb: p.urls.small,
    ref: p.urls.regular,
    alt: p.alt_description || p.description || q,
    credit: `${lang === "bn" ? "ছবি" : "Photo"}: ${p.user.name} / Unsplash`,
    link: `${p.user.links.html}?${UTM}`,
    track: p.links.download_location,
    width: p.width,
    height: p.height,
  }));
}

type PexelsPhoto = {
  id: number;
  alt?: string;
  width: number;
  height: number;
  url: string;
  photographer: string;
  photographer_url: string;
  src: { large2x: string; large: string; medium: string };
};

export async function pexelsSearch(q: string, page: number, lang: "bn" | "en"): Promise<PhotoHit[]> {
  const key = process.env.PEXELS_API_KEY;
  if (!key) return [];
  const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(q)}&page=${page}&per_page=24&orientation=landscape`;
  const r = await fetch(url, { headers: { Authorization: key }, cache: "no-store" });
  if (!r.ok) throw new Error(`Pexels search failed (${r.status}).`);
  const j = (await r.json()) as { photos: PexelsPhoto[] };
  return j.photos.map((p) => ({
    id: `pexels-${p.id}`,
    source: "pexels",
    thumb: p.src.medium,
    ref: p.src.large2x,
    alt: p.alt || q,
    credit: `${lang === "bn" ? "ছবি" : "Photo"}: ${p.photographer} / Pexels`,
    link: p.url,
    width: p.width,
    height: p.height,
  }));
}

/** Tell Unsplash a photo was used (required by their API guidelines). */
export async function unsplashTrack(downloadLocation: string) {
  const key = process.env.UNSPLASH_ACCESS_KEY;
  if (!key || !/^https:\/\/api\.unsplash\.com\//.test(downloadLocation)) return false;
  const r = await fetch(downloadLocation, { headers: { Authorization: `Client-ID ${key}` }, cache: "no-store" });
  return r.ok;
}
