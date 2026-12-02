import Link from "next/link";
import { AdBand, L, PageTitle, SectionTitle, Thumb, VideoCard, ago } from "@/components/site/portal";
import { LoadMore, Scroller } from "@/components/site/widgets";
import { episodes, shows } from "@/lib/data";
import { videoItems, type VideoItem } from "@/lib/filler";
import { href, num, t, type Lang } from "@/lib/i18n";

export const metadata = { title: "ভিডিও / Video" };

const GROUPS: { key: string; sections: string[]; bn: string; en: string; carousel?: boolean }[] = [
  { key: "bangladesh", sections: ["national", "country"], bn: "বাংলাদেশ", en: "Bangladesh" },
  { key: "entertainment", sections: ["entertainment"], bn: "বিনোদন", en: "Entertainment", carousel: true },
  { key: "politics", sections: ["politics", "economy"], bn: "রাজনীতি ও অর্থনীতি", en: "Politics & economy" },
  { key: "sports", sections: ["sports"], bn: "খেলা", en: "Sports" },
  { key: "explainers", sections: ["technology", "fact-check", "health", "environment"], bn: "জানুন ও বুঝুন", en: "Explainers", carousel: true },
];

export default async function VideoHub({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  const d = t(lang);
  const vids = videoItems.filter((v) => v.lang === lang);
  const [hero, ...rest] = vids;
  const side = rest.slice(0, 4);
  const picks = [...vids].sort((a, b) => ((b.id * 5) % 11) - ((a.id * 5) % 11)).slice(0, 4);
  return (
    <div className="pb-6">
      <AdBand lang={lang} slot="video-top" />
      <PageTitle lang={lang} title={L(lang, "ভিডিও", "Video")} links={GROUPS.map((g) => ({ label: L(lang, g.bn, g.en), href: `#${g.key}` })).concat(shows.map((s) => ({ label: s.name[lang], href: href(lang, `/tv/${s.slug}`) })))} />

      {hero && (
        <section className="-mx-4 grid gap-4 bg-slate-900 p-4 sm:mx-0 sm:rounded lg:grid-cols-[1.6fr_1fr]">
          <Link href={href(lang, `/tv/v/${hero.id}`)} className="group relative block min-w-0 overflow-hidden">
            <Thumb tone={hero.tone} story={hero} ratio="aspect-video" priority sizes="(max-width: 768px) 100vw, 720px" play label={`${num(lang, hero.minutes)}:${num(lang, "00")}`} />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-4 pt-16">
              <span className="block text-[1.4rem] font-bold leading-snug text-white group-hover:underline sm:text-[1.7rem]">{hero.title}</span>
              <span className="mt-1 block text-xs text-white/70">{ago(lang, hero.published)}</span>
            </span>
          </Link>
          <div className="grid grid-cols-2 gap-4">
            {side.map((v) => <VideoCard key={v.id} v={v} lang={lang} dark wide />)}
          </div>
        </section>
      )}

      {GROUPS.map((g, gi) => {
        const items = vids.filter((v) => g.sections.includes(v.section));
        if (items.length === 0) return null;
        return (
          <section key={g.key} id={g.key} className="mt-10 scroll-mt-20">
            <SectionTitle lang={lang} title={L(lang, g.bn, g.en)} />
            {g.carousel ? (
              <Scroller label={L(lang, g.bn, g.en)}>{items.map((v) => <VideoCard key={v.id} v={v} lang={lang} />)}</Scroller>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{items.slice(0, 4).map((v) => <VideoCard key={v.id} v={v} lang={lang} wide />)}</div>
            )}
            {gi === 1 && (
              <div className="mt-10 rounded bg-slate-900 p-5">
                <h2 className="mb-4 text-[1.3rem] font-bold text-white">⭐ {L(lang, "নির্বাচিত ভিডিও", "Editor's picks")}</h2>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{picks.map((v) => <VideoCard key={v.id} v={v} lang={lang} dark wide />)}</div>
              </div>
            )}
          </section>
        );
      })}

      <section className="mt-10">
        <SectionTitle lang={lang} title={d.shows} />
        <div className="grid gap-5 md:grid-cols-3">
          {shows.map((s) => (
            <Link key={s.slug} href={href(lang, `/tv/${s.slug}`)} className="group rounded border border-slate-200 p-3 hover:border-[#D40000]">
              <span className="block aspect-video rounded" style={{ background: `linear-gradient(135deg, ${s.tone[0]}, ${s.tone[1]})` }} />
              <span className="mt-2 block text-lg font-bold group-hover:text-[#B00000]">{s.name[lang]}</span>
              <span className="block text-sm text-slate-500">{s.format[lang]} · {s.schedule[lang]}</span>
              <span className="mt-1 block text-sm">{num(lang, episodes.filter((e) => e.show === s.slug).length)} {d.episodes}</span>
            </Link>
          ))}
        </div>
      </section>

      <AdBand lang={lang} slot="video-top" />

      <section>
        <SectionTitle lang={lang} title={`${L(lang, "আরও", "More")} - ${L(lang, "ভিডিও", "Video")}`} />
        <LoadMore label={L(lang, "আরও", "Load more")} initial={6} step={6}>
          {vids.map((v) => <VideoRow key={v.id} v={v} lang={lang} />)}
        </LoadMore>
      </section>
    </div>
  );
}

function VideoRow({ v, lang }: { v: VideoItem; lang: Lang }) {
  return (
    <article className="flex gap-4 border-b border-slate-200 py-3.5">
      <Link href={href(lang, `/tv/v/${v.id}`)} tabIndex={-1} aria-hidden="true" className="w-36 shrink-0 sm:w-44"><Thumb tone={v.tone} story={v} ratio="aspect-video" play label={`${num(lang, v.minutes)}:${num(lang, "00")}`} /></Link>
      <div className="min-w-0">
        <h3 className="font-bold leading-snug"><Link href={href(lang, `/tv/v/${v.id}`)} className="hover:text-[#B00000]">{v.title}</Link></h3>
        <p className="mt-1 text-sm text-slate-600">{v.summary}</p>
        <p className="mt-1 text-xs text-slate-500">{ago(lang, v.published)}</p>
      </div>
    </article>
  );
}
