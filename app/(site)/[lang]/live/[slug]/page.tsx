import Link from "next/link";
import { notFound } from "next/navigation";
import { cx, headFont } from "@/components/site/ui";
import { articlePath, findById, liveBlogs } from "@/lib/data";
import { fmtDateTime, fmtTime, href, t, type Lang } from "@/lib/i18n";

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(liveBlogs).map((slug) => ({ slug }));
}

export default async function LivePage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang: l, slug } = await params;
  const lang = l as Lang;
  const b = liveBlogs[slug];
  if (!b) notFound();
  const d = t(lang);
  const base = findById(b.article);
  const story = base && (base.lang === lang ? base : base.counterpart ? findById(base.counterpart) : undefined);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "LiveBlogPosting", headline: b.title.en, coverageStartTime: b.entries.at(-1)?.time,
    liveBlogUpdate: b.entries.map((e) => ({ "@type": "BlogPosting", headline: e.text.en, datePublished: e.time })),
  };
  return (
    <div className="mx-auto max-w-3xl py-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="flex items-center gap-2 text-sm font-bold text-brand-ink"><span className="h-2.5 w-2.5 animate-pulse rounded-full bg-brand motion-reduce:animate-none" />{d.liveUpdates}</p>
      <h1 className={cx("mt-1 text-3xl font-bold", headFont(lang))}>{b.title[lang]}</h1>
      <div className="mt-4 rounded border-l-4 border-brand bg-wash p-4"><b>{d.pinned}:</b> {b.summary[lang]}</div>
      {story && <p className="mt-3 text-sm"><Link href={href(lang, articlePath(story))} className="text-brand-ink hover:underline">{story.title} →</Link></p>}
      <ol className="mt-6 border-l-2 border-line">
        {b.entries.map((e) => (
          <li key={e.time} className="relative pb-6 pl-6">
            <span className="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full bg-brand" />
            <time dateTime={e.time} className="font-mono text-sm font-semibold">{fmtTime(lang, e.time)}</time>
            <p className="mt-1 text-[1.05rem]">{e.text[lang]}</p>
          </li>
        ))}
      </ol>
      <p className="text-xs text-muted">{lang === "bn" ? "শেষ আপডেট" : "Last updated"}: {fmtDateTime(lang, b.entries[0].time)}</p>
    </div>
  );
}
