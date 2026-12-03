// Which part of the country a social account covers. A national Page takes every story; a district or
// division Page (e.g. "ট্রু নিউজ বরিশাল") only gets stories from its area. Shared by the admin and the publisher.

import { divisions } from "@/lib/data";

export const DIVISION_SLUGS = divisions.map((d) => d.slug);
export const DISTRICT_SLUGS = divisions.flatMap((d) => d.districts.map((x) => x.slug));

const list = (v: unknown) => (Array.isArray(v) ? (v as unknown[]).map(String).filter(Boolean) : []);
const norm = (v: unknown) => String(v ?? "").trim().toLowerCase();

/** Turns "Barishal", "বরিশাল" or "barishal" into the district slug. */
export function districtSlug(v: unknown): string {
  const s = norm(v);
  if (!s) return "";
  for (const d of divisions) for (const x of d.districts) if (x.slug === s || x.name.en.toLowerCase() === s || x.name.bn === s) return x.slug;
  return s;
}

export function divisionOfDistrict(slug: string): string {
  return divisions.find((d) => d.districts.some((x) => x.slug === slug))?.slug ?? "";
}

export function divisionSlug(v: unknown): string {
  const s = norm(v);
  return divisions.find((d) => d.slug === s || d.name.en.toLowerCase() === s || d.name.bn === s)?.slug ?? s;
}

export const isLocal = (account: Record<string, unknown>) => list(account.divisions).length > 0 || list(account.districts).length > 0;

/** True when the story is in the account's area (accounts with no area take every story). */
export function areaMatches(account: Record<string, unknown>, story: Record<string, unknown>): boolean {
  const divs = list(account.divisions);
  const dists = list(account.districts);
  if (!divs.length && !dists.length) return true;
  const dist = districtSlug(story.district);
  const div = divisionSlug(story.division) || divisionOfDistrict(dist);
  return (!!dist && dists.includes(dist)) || (!!div && divs.includes(div)) || (!!dist && divs.includes(divisionOfDistrict(dist)));
}

const nameOf = (slug: string, lang: "bn" | "en") => {
  for (const d of divisions) {
    const x = d.districts.find((y) => y.slug === slug);
    if (x) return x.name[lang];
  }
  return slug;
};

/** "Whole country", "Barishal division", "Bhola, Patuakhali" … */
export function areaLabel(account: Record<string, unknown>, lang: "bn" | "en" = "en"): string {
  const divs = list(account.divisions).map((s) => divisions.find((d) => d.slug === s)?.name[lang] ?? s);
  const dists = list(account.districts).map((s) => nameOf(s, lang));
  if (!divs.length && !dists.length) return lang === "bn" ? "সারা দেশ" : "Whole country";
  const parts = [...divs.map((d) => (lang === "bn" ? `${d} বিভাগ` : `${d} division`)), ...dists];
  return parts.length > 3 ? `${parts.slice(0, 3).join(", ")} +${parts.length - 3}` : parts.join(", ");
}

/**
 * Guesses the area from a Page or channel name, e.g. "True News Barishal" or "ট্রু নিউজ পটুয়াখালী".
 * A name that matches a district is taken as that district (district Pages are the common case).
 */
export function guessArea(name: string): { divisions: string[]; districts: string[] } {
  const n = name.toLowerCase();
  const has = (w: string) => (/[a-z]/.test(w) ? new RegExp(`(^|[^a-z])${w.toLowerCase()}([^a-z]|$)`).test(n) : n.includes(w));
  for (const d of divisions) for (const x of d.districts) if (has(x.name.en) || has(x.name.bn) || has(x.slug)) return { divisions: [], districts: [x.slug] };
  for (const d of divisions) if (has(d.name.en) || has(d.name.bn)) return { divisions: [d.slug], districts: [] };
  return { divisions: [], districts: [] };
}
