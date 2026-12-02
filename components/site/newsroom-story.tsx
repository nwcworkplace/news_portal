"use client";

// Stories published from the admin (written by staff or with AI) appear on the
// website straight away. With a database connected these come from the API;
// in the demo they come from this browser's data.
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Rec } from "@/lib/store";
import { useCollection } from "@/lib/store/client";
import { useFileUrl } from "@/lib/blobstore";
import type { Lang } from "@/lib/i18n";
import { STOCK_CREDIT, stockById, storyImage } from "@/lib/photos";
import { sanitizeHtml } from "@/lib/sanitize";
import { AdBand, SideAd } from "./ad-slot";
import { Comments } from "./live";
import { ArticleTools, ReadingProgress, ShareIcons } from "./widgets";

const L = (lang: Lang, bn: string, en: string) => (lang === "bn" ? bn : en);
const PUB = /Published|Updated|Corrected/;
const base = (lang: Lang, p: string) => (lang === "bn" ? p : `/en${p}`);

const SLOT = (p: unknown) => (p === "Lead" ? 0 : /^Top (\d+)$/.test(String(p)) ? Number(String(p).slice(4)) : 99);

/** Newsroom stories, ordered by Sort News placement (Lead, Top 1…), then pinned, then newest. */
export function useNewsroomStories(lang: Lang) {
  const { rows } = useCollection("articles");
  return (rows ?? [])
    .filter((a) => a.edition === lang && a.origin && PUB.test(String(a.status)))
    .sort((a, b) => SLOT(a.placement) - SLOT(b.placement) || Number(!!b.pinned) - Number(!!a.pinned) || String(b.publishAt || b.updatedAt).localeCompare(String(a.publishAt || a.updatedAt)));
}

function LiveUpdates({ storyId, lang }: { storyId: string; lang: Lang }) {
  const { rows } = useCollection("live-updates");
  const items = (rows ?? []).filter((u) => u.story === storyId && u.status !== "Hidden").sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || String(b.time).localeCompare(String(a.time)));
  if (!items.length) return null;
  return (
    <section aria-label={L(lang, "সরাসরি আপডেট", "Live updates")} className="mt-6 border-l-4 border-[#D40000] pl-4">
      <h2 className="flex items-center gap-2 text-lg font-bold text-[#D40000]"><span className="h-2 w-2 animate-pulse rounded-full bg-[#D40000] motion-reduce:animate-none" />{L(lang, "সরাসরি আপডেট", "Live updates")}</h2>
      <ol className="mt-3 grid gap-5">
        {items.map((u) => (
          <li key={u.id}>
            <time className="text-sm font-semibold text-slate-500">{new Date(String(u.time)).toLocaleString(lang === "bn" ? "bn-BD" : "en-GB", { hour: "numeric", minute: "2-digit", day: "numeric", month: "short", timeZone: "Asia/Dhaka" })}{u.pinned ? ` · ${L(lang, "পিন করা", "Pinned")}` : ""}</time>
            {u.title ? <h3 className="mt-0.5 text-lg font-bold">{String(u.title)}</h3> : null}
            <p className="mt-1 text-[1.05rem] leading-relaxed">{String(u.text)}</p>
            {u.imageRef ? <figure className="mt-2"><Img a={{ ...u, imageAlt: u.caption } as Rec} lang={lang} className="aspect-[16/9] w-full rounded" />{u.caption ? <figcaption className="mt-1 text-sm text-slate-500">{String(u.caption)}</figcaption> : null}</figure> : null}
          </li>
        ))}
      </ol>
    </section>
  );
}

function Body({ a, lang, paras }: { a: Rec; lang: Lang; paras: string[] }) {
  const [html, setHtml] = useState("");
  useEffect(() => {
    if (typeof a.bodyHtml === "string" && a.bodyHtml.trim()) setHtml(sanitizeHtml(a.bodyHtml));
  }, [a.bodyHtml]);
  if (html) return <div className="news-body mt-5 max-w-[44rem]" dangerouslySetInnerHTML={{ __html: html }} />;
  return <div className="news-body mt-5 max-w-[44rem]">{paras.map((p, i) => <div key={i}><p>{p}</p>{i === 1 && <AdBand lang={lang} slot="article-inline" size="300×250" h="h-[250px]" className="[&>div]:max-w-[300px]" />}</div>)}</div>;
}

const tagsOf = (a: Rec) => (Array.isArray(a.tags) ? (a.tags as string[]) : []);

/** The story's own image, or a topic-matched free photo when it has none. */
function Img({ a, lang, className }: { a: Rec; lang: Lang; className?: string }) {
  const own = typeof a.imageRef === "string" && a.imageRef ? a.imageRef : null;
  const url = useFileUrl(own);
  const fallback = storyImage({ id: a.id, section: String(a.section ?? ""), title: String(a.title ?? ""), summary: String(a.summary ?? ""), tags: tagsOf(a) }, lang);
  const src = own ? url : fallback.src;
  if (!src) return <div className={`bg-gradient-to-br from-slate-700 to-[#D40000] ${className ?? ""}`} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={own ? String(a.imageAlt ?? "") : fallback.alt} className={`object-cover ${className ?? ""}`} data-keep-colour />;
}

function caption(a: Rec, lang: Lang) {
  const ref = typeof a.imageRef === "string" ? a.imageRef : "";
  if (!ref) return storyImage({ id: a.id, section: String(a.section ?? ""), title: String(a.title ?? ""), summary: String(a.summary ?? ""), tags: tagsOf(a) }, lang).caption;
  const alt = String(a.imageAlt ?? stockById(ref.replace(/^stock:/, ""))?.alt[lang] ?? "");
  const credit = a.imageCredit ? String(a.imageCredit) : ref.startsWith("stock:") ? STOCK_CREDIT[lang] : ref.startsWith("idb:") && a.aiAssisted ? L(lang, "এআই দিয়ে তৈরি প্রতীকী ছবি", "AI-generated illustration") : "";
  return [alt, credit].filter(Boolean).join(" · ");
}

function AiLabel({ lang }: { lang: Lang }) {
  return <span className="inline-flex items-center gap-1 rounded bg-violet-100 px-2 py-0.5 text-xs font-semibold text-violet-800">✦ {L(lang, "এআই-সহায়তায় লেখা, সম্পাদক যাচাই করেছেন", "Written with AI assistance, checked by an editor")}</span>;
}

/** Homepage strip: the newest stories from the newsroom and AI desk. Hidden when there are none. */
export function NewsroomFeed({ lang }: { lang: Lang }) {
  const items = useNewsroomStories(lang).slice(0, 4);
  if (!items.length) return null;
  return (
    <section className="mt-6 rounded-lg border-2 border-[#D40000]/20 p-4">
      <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-[#D40000]"><span className="h-2 w-2 animate-pulse rounded-full bg-[#D40000] motion-reduce:animate-none" />{L(lang, "নিউজরুম থেকে সর্বশেষ", "Just in from the newsroom")}</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((a) => (
          <article key={a.id}>
            <Link href={`${base(lang, "/story")}?id=${encodeURIComponent(a.id)}`} className="group block">
              <Img a={a} lang={lang} className="aspect-[16/10] w-full rounded" />
              <h3 className="mt-2 font-bold leading-snug group-hover:text-[#B00000]">{String(a.title)}</h3>
            </Link>
            {a.aiAssisted ? <p className="mt-1 text-xs text-violet-700">✦ {L(lang, "এআই-সহায়তায়", "AI-assisted")}</p> : null}
          </article>
        ))}
      </div>
    </section>
  );
}

export function NewsroomStory({ lang }: { lang: Lang }) {
  const { rows } = useCollection("articles");
  const [id, setId] = useState<string | null>(null);
  useEffect(() => setId(new URLSearchParams(window.location.search).get("id")), []);
  const live = useCollection("live-updates");
  const base0: Rec | undefined = (rows ?? []).find((x) => x.id === id);
  // A live update can take over the story's headline or picture ("Replace headline / thumbnail").
  const ups = (live.rows ?? []).filter((u) => base0 && u.story === base0.id && u.status !== "Hidden").sort((x, y) => String(y.time).localeCompare(String(x.time)));
  const head = ups.find((u) => u.replaceHeadline && u.title);
  const pic = ups.find((u) => u.replaceThumbnail && u.imageRef);
  const a: Rec | undefined = base0 ? { ...base0, ...(head ? { title: head.title } : {}), ...(pic ? { imageRef: pic.imageRef, imageAlt: pic.caption ?? base0.imageAlt, imageCredit: "" } : {}) } : undefined;
  const audioUrl = useFileUrl(typeof a?.audioRef === "string" ? a.audioRef : null);
  if (rows === null || id === null) return <p className="py-16 text-center text-slate-500">…</p>;
  if (!a || !PUB.test(String(a.status))) {
    return (
      <div className="py-16 text-center">
        <p className="text-lg font-semibold">{L(lang, "খবরটি পাওয়া যায়নি বা এখনো প্রকাশিত হয়নি।", "This story was not found or is not published yet.")}</p>
        <Link href={base(lang, "/")} className="mt-3 inline-block text-[#B00000] underline">{L(lang, "প্রচ্ছদে ফিরুন", "Back to the homepage")}</Link>
      </div>
    );
  }
  const paras = String(a.body ?? "").split(/\n{2,}/).filter(Boolean);
  const path = `${base(lang, "/story")}?id=${encodeURIComponent(a.id)}`;
  return (
    <div>
      <ReadingProgress />
      <AdBand lang={lang} slot="article-top" section={String(a.section)} sensitive={Array.isArray(a.flags) && (a.flags as string[]).length > 0} />
      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <article className="min-w-0">
          {a.kicker ? <p className="text-[1.05rem] font-semibold text-[#D40000]">{String(a.kicker)}</p> : null}
          <h1 className="mt-1 text-[1.9rem] font-bold leading-tight sm:text-[2.5rem]">{String(a.title)}</h1>
          {a.hanger ? <p className="mt-1 text-xl font-semibold text-violet-800">{String(a.hanger)}</p> : null}
          {a.summary ? <p className="mt-3 text-lg text-slate-600">{String(a.summary)}</p> : null}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-y border-slate-200 py-3">
            <div className="text-sm"><b>{Array.isArray(a.reporters) && (a.reporters as string[]).length ? (a.reporters as string[]).join(", ") : String(a.author ?? "").replace(/ \(AI-assisted\)$/, "")}</b>{a.sourceLine ? <span className="text-slate-600">, {String(a.sourceLine)}</span> : null}<p className="text-slate-500">{L(lang, "প্রকাশ", "Published")}: {new Date(String(a.publishAt || a.updatedAt)).toLocaleString(lang === "bn" ? "bn-BD" : "en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" })}</p></div>
            <ShareIcons lang={lang} title={String(a.title)} path={path} />
          </div>
          {a.aiAssisted ? <div className="mt-3"><AiLabel lang={lang} /></div> : null}
          <figure className="mt-4"><Img a={a} lang={lang} className="aspect-[16/9] w-full rounded" /><figcaption className="mt-2 text-sm text-slate-500">{caption(a, lang)}</figcaption></figure>
          {audioUrl && <div className="mt-4 rounded border border-slate-200 p-3"><p className="mb-2 text-sm font-semibold">🎧 {L(lang, "খবরটি শুনুন", "Listen to this story")}</p><audio controls src={audioUrl} className="w-full" /></div>}
          <div className="mt-4"><ArticleTools lang={lang} id={Number(String(a.id).replace(/\D/g, "").slice(-9)) || 1} text={[a.title, ...paras].join("। ")} /></div>
          <Body a={a} lang={lang} paras={paras} />
          {a.liveStory ? <LiveUpdates storyId={a.id} lang={lang} /> : null}
          {a.sources ? <p className="mt-4 rounded bg-slate-50 p-3 text-sm text-slate-600"><b>{L(lang, "সূত্র", "Sources")}:</b> {String(a.sources)}</p> : null}
          {Array.isArray(a.tags) && (a.tags as string[]).length > 0 && <div className="mt-5 flex flex-wrap gap-2">{(a.tags as string[]).map((t) => <Link key={t} href={`${base(lang, "/search")}?q=${encodeURIComponent(t)}`} className="rounded-full border border-slate-300 px-3 py-1 text-sm hover:border-[#D40000]">{t}</Link>)}</div>}
          <div className="mt-8"><Comments lang={lang} articleId={Number(String(a.id).replace(/\D/g, "").slice(-9)) || 1} /></div>
        </article>
        <aside className="grid content-start gap-6"><SideAd lang={lang} slot="article-sidebar" /></aside>
      </div>
    </div>
  );
}
