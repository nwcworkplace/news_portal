"use client";

// Website pieces driven by the admin desk: trending topics bar, topic pages
// and the footer social links from Settings.
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { DEFAULT_SITE, readSite, type SiteSettings } from "@/lib/site-settings";
import type { Rec } from "@/lib/store";
import { useCollection } from "@/lib/store/client";
import { SocialIcon } from "./widgets";

const L = (lang: Lang, bn: string, en: string) => (lang === "bn" ? bn : en);
const base = (lang: Lang, p: string) => (lang === "bn" ? p : `/en${p}`);
const PUB = /Published|Updated|Corrected/;
const edOk = (x: Rec, lang: Lang) => x.edition === "Both" || x.edition === (lang === "bn" ? "Bangla" : "English");

function useSite() {
  const [s, setS] = useState<SiteSettings>(DEFAULT_SITE);
  useEffect(() => {
    const load = () => setS(readSite());
    load();
    window.addEventListener("tn:settings", load);
    return () => window.removeEventListener("tn:settings", load);
  }, []);
  return s;
}

/** Trending topics bar (Admin → Desk → Trending topics). */
export function TrendingBar({ lang }: { lang: Lang }) {
  const { rows } = useCollection("trending-topics");
  const pages = useCollection("topic-pages");
  const site = useSite();
  const topics = (rows ?? []).filter((x) => x.status === "Active" && edOk(x, lang)).sort((a, b) => Number(a.order ?? 99) - Number(b.order ?? 99)).slice(0, 10);
  if (!topics.length || site.features.trending === false) return null;
  const hrefOf = (x: Rec) => {
    if (x.link) return String(x.link);
    const page = (pages.rows ?? []).find((p) => p.slug === x.slug && p.status === "Active");
    return page ? `${base(lang, "/topic")}?slug=${encodeURIComponent(String(x.slug))}` : `${base(lang, "/search")}?q=${encodeURIComponent(String(x.title))}`;
  };
  return (
    <nav aria-label={L(lang, "ট্রেন্ডিং", "Trending")} className="mt-3 flex items-center gap-2 overflow-x-auto whitespace-nowrap text-sm [scrollbar-width:none]">
      <span className="shrink-0 font-bold text-[#D40000]">{L(lang, "ট্রেন্ডিং", "Trending")}</span>
      {topics.map((x) => <Link key={x.id} href={hrefOf(x)} className="shrink-0 rounded-full border border-slate-200 px-3 py-1 hover:border-[#D40000] hover:text-[#B00000]">#{String(x.title)}</Link>)}
    </nav>
  );
}

/** Topic page at /topic?slug=… (Admin → Growth & SEO → Topic pages). */
export function TopicPage({ lang }: { lang: Lang }) {
  const { rows } = useCollection("topic-pages");
  const arts = useCollection("articles");
  const [slug, setSlug] = useState<string | null>(null);
  useEffect(() => setSlug(new URLSearchParams(window.location.search).get("slug")), []);
  const page = (rows ?? []).find((p) => p.slug === slug && p.status === "Active");
  useEffect(() => {
    if (!page) return;
    const today = new Date().toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
    document.title = `${String(page.metaTitle || page.title)}${page.dateInTitle ? ` — ${today}` : ""}`;
    const md = document.querySelector('meta[name="description"]');
    if (md && page.metaDescription) md.setAttribute("content", String(page.metaDescription));
  }, [page, lang]);
  if (rows === null || slug === null) return <p className="py-16 text-center text-slate-500">…</p>;
  if (!page) return <p className="py-16 text-center text-lg">{L(lang, "পাতাটি পাওয়া যায়নি।", "Page not found.")}</p>;
  const words = [String(page.title), ...(Array.isArray(page.metaKeywords) ? (page.metaKeywords as string[]) : [])].map((w) => w.toLowerCase()).filter((w) => w.length > 2);
  const stories = (arts.rows ?? [])
    .filter((a) => PUB.test(String(a.status)) && a.edition === lang && words.some((w) => `${a.title} ${a.summary ?? ""} ${(Array.isArray(a.tags) ? (a.tags as string[]).join(" ") : "")}`.toLowerCase().includes(w)))
    .sort((a, b) => String(b.publishAt || b.updatedAt).localeCompare(String(a.publishAt || a.updatedAt)))
    .slice(0, 30);
  return (
    <div className="py-4">
      <p className="text-sm font-semibold uppercase tracking-wide text-[#D40000]">{String(page.pageType)}</p>
      <h1 className="mt-1 text-3xl font-bold">{String(page.title)}</h1>
      {page.description ? <p className="mt-3 max-w-3xl text-lg text-slate-600">{String(page.description)}</p> : null}
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stories.map((a) => <li key={a.id} className="border-b border-slate-200 pb-3"><Link href={`${base(lang, "/story")}?id=${encodeURIComponent(a.id)}`} className="font-semibold hover:text-[#B00000]">{String(a.title)}</Link>{a.summary ? <p className="mt-1 line-clamp-2 text-sm text-slate-600">{String(a.summary)}</p> : null}</li>)}
        {!stories.length && <li className="text-slate-500">{L(lang, "এই বিষয়ে এখনো খবর নেই।", "No stories on this topic yet.")}</li>}
      </ul>
    </div>
  );
}

const NETS: [keyof SiteSettings, string][] = [["facebook", "facebook"], ["youtube", "youtube"], ["x", "x"], ["instagram", "instagram"], ["linkedin", "linkedin"], ["tiktok", "tiktok"], ["whatsappChannel", "whatsapp"], ["telegram", "telegram"]];

/** Footer social icons, linked to the pages set in Admin → Settings → Social links. */
export function SocialLinks() {
  const s = useSite();
  return (
    <>
      {NETS.map(([k, name]) => {
        const url = String(s[k] ?? "");
        return url ? (
          <a key={name} href={url} aria-label={name} target="_blank" rel="noopener noreferrer" className="transition hover:scale-110"><SocialIcon name={name as Parameters<typeof SocialIcon>[0]["name"]} /></a>
        ) : (
          <span key={name} aria-hidden="true" title="Add this link in Admin → Settings → Social links" className="opacity-40"><SocialIcon name={name as Parameters<typeof SocialIcon>[0]["name"]} /></span>
        );
      })}
    </>
  );
}
