import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdBand, L, SectionTitle, SideAd, VideoCard, ago, catName } from "@/components/site/portal";
import { ShareIcons } from "@/components/site/widgets";
import { VideoPlayer } from "@/components/site/media";
import { shows } from "@/lib/data";
import { videoItems } from "@/lib/filler";
import { fmtDateTime, href, num, type Lang } from "@/lib/i18n";

type P = { params: Promise<{ lang: string; id: string }> };

export const dynamicParams = false;
export function generateStaticParams({ params }: { params: { lang: string } }) {
  return videoItems.filter((v) => v.lang === params.lang).map((v) => ({ id: String(v.id) }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { id } = await params;
  const v = videoItems.find((x) => x.id === Number(id));
  return v ? { title: v.title, description: v.summary, openGraph: { type: "video.other", title: v.title } } : {};
}

export default async function VideoPage({ params }: P) {
  const { lang: l, id } = await params;
  const lang = l as Lang;
  const v = videoItems.find((x) => x.id === Number(id) && x.lang === lang);
  if (!v) notFound();
  const show = shows.find((s) => s.slug === v.show);
  const more = videoItems.filter((x) => x.lang === lang && x.id !== v.id);
  const same = more.filter((x) => x.section === v.section).concat(more).slice(0, 8);
  const path = href(lang, `/tv/v/${v.id}`);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: v.title,
    description: v.summary,
    uploadDate: v.published,
    duration: `PT${v.minutes}M`,
    thumbnailUrl: [`https://truenews.press/og/v${v.id}.jpg`],
    publisher: { "@id": "https://truenews.press/#org" },
  };
  return (
    <div className="pb-6">
      <AdBand lang={lang} slot="video-top" />
      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <article className="min-w-0">
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
          <nav aria-label="Breadcrumb" className="mb-3 text-sm text-slate-500">
            <Link href={href(lang, "/tv")} className="font-semibold text-[#D40000] hover:underline">{L(lang, "ভিডিও", "Video")}</Link> › {catName(v.section, lang)}
          </nav>
          <VideoPlayer lang={lang} title={v.title} tone={v.tone} minutes={v.minutes} />
          <h1 className="mt-4 text-[1.6rem] font-bold leading-snug sm:text-[2rem]">{v.title}</h1>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-y border-slate-200 py-3 text-sm text-slate-500">
            <span>
              {show && <Link href={href(lang, `/tv/${show.slug}`)} className="font-semibold text-[#B00000] hover:underline">{show.name[lang]}</Link>} · {fmtDateTime(lang, v.published)} · {num(lang, v.minutes)} {L(lang, "মিনিট", "min")}
            </span>
            <ShareIcons lang={lang} title={v.title} path={path} />
          </div>
          <p className="mt-4 text-[1.05rem]">{v.summary}</p>
          <details className="mt-4 rounded border border-slate-200 p-3">
            <summary className="cursor-pointer font-semibold">{L(lang, "অধ্যায় ও ট্রান্সক্রিপ্ট", "Chapters and transcript")}</summary>
            <ol className="mt-2 grid gap-1 text-sm">
              <li>{num(lang, "00:00")} — {L(lang, "শিরোনাম", "Headlines")}</li>
              <li>{num(lang, "01:30")} — {L(lang, "সরেজমিন প্রতিবেদন", "On the ground")}</li>
              <li>{num(lang, "04:10")} — {L(lang, "বিশেষজ্ঞের মত", "Expert view")}</li>
            </ol>
            <p className="mt-2 text-sm text-slate-600">{L(lang, "স্বয়ংক্রিয় ট্রান্সক্রিপ্ট সম্পাদক যাচাই করে প্রকাশ করবেন (নমুনা)।", "An auto transcript is checked by an editor before publishing (sample).")}</p>
          </details>
        </article>
        <aside className="grid content-start gap-5">
          <SideAd lang={lang} slot="article-sidebar" />
          <section>
            <SectionTitle lang={lang} title={L(lang, "পরের ভিডিও", "Up next")} />
            <div className="grid gap-4">{same.slice(0, 4).map((x) => <Link key={x.id} href={href(lang, `/tv/v/${x.id}`)} className="grid grid-cols-[8rem_1fr] gap-3 text-sm font-semibold hover:text-[#B00000]"><span className="block aspect-video rounded" style={{ background: `linear-gradient(135deg, ${x.tone[0]}, ${x.tone[1]})` }} /><span>{x.title}<span className="block text-xs font-normal text-slate-500">{ago(lang, x.published)}</span></span></Link>)}</div>
          </section>
        </aside>
      </div>
      <section className="mt-10">
        <SectionTitle lang={lang} title={L(lang, "আরও ভিডিও", "More videos")} link={href(lang, "/tv")} />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{same.slice(4, 8).map((x) => <VideoCard key={x.id} v={x} lang={lang} wide />)}</div>
      </section>
    </div>
  );
}
