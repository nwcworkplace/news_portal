import { TrendingBar } from "@/components/site/desk-widgets";
import Link from "next/link";
import { SectionHead, StoryCard, cx, headFont } from "@/components/site/ui";
import { AdBand, SideAd } from "@/components/site/portal";
import { Ticker } from "@/components/site/client";
import { MarketBox, NewsletterBox, PollBox } from "@/components/site/live";
import { NewsroomFeed } from "@/components/site/newsroom-story";
import { articlePath, byLang, categories, divisions, episodes, liveBlogs, shows } from "@/lib/data";
import { href, num, t, type Lang } from "@/lib/i18n";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  const d = t(lang);
  const all = byLang(lang).filter((a) => a.type !== "sponsored");
  const lead = all.find((a) => a.breaking) ?? all[0];
  const rest = all.filter((a) => a.id !== lead.id && a.type !== "opinion" && a.type !== "factcheck" && a.type !== "video");
  const top = rest.slice(0, 4);
  const latest = byLang(lang).slice(0, 8);
  const facts = all.filter((a) => a.type === "factcheck");
  const opinion = all.filter((a) => a.type === "opinion");
  const exclusive = all.filter((a) => a.exclusive);
  const live = liveBlogs.cyclone;
  const sponsored = byLang(lang).find((a) => a.type === "sponsored");
  const sectionBlocks = ["national", "economy", "education", "technology", "environment", "probash", "international", "sports", "health", "entertainment", "politics"]
    .map((slug) => ({ cat: categories.find((c) => c.slug === slug)!, items: all.filter((a) => a.section === slug && a.type !== "video") }))
    .filter((b) => b.items.length > 0)
    .slice(0, 6);

  return (
    <div className="pb-5">
      {/* Ad positions follow the usual Bangladeshi portal layout: top leaderboard, billboard,
          right-rail boxes, in-feed bands between sections and a sticky half-page. Managed in Admin → Ad inventory. */}
      <AdBand lang={lang} slot="top-leaderboard" size="728×90 / 320×100" />
      <Ticker lang={lang} items={latest.slice(0, 5).map((a) => ({ title: a.title, href: href(lang, articlePath(a)) }))} />
      <TrendingBar lang={lang} />

      {live.status === "live" && (
        <Link href={href(lang, "/live/cyclone")} className="mt-3 flex items-center gap-3 rounded border border-brand bg-brand-soft px-4 py-2.5 hover:bg-brand hover:text-white">
          <span className="flex items-center gap-1.5 text-sm font-bold text-brand-ink"><span className="h-2 w-2 animate-pulse rounded-full bg-brand motion-reduce:animate-none" />{d.live}</span>
          <span className={cx("font-semibold", headFont(lang))}>{live.title[lang]}</span>
        </Link>
      )}

      <NewsroomFeed lang={lang} />

      <section className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr_0.9fr]">
        <div className="min-w-0">
          <StoryCard a={lead} variant="lead" />
          <div className="mt-5 border-t border-line">
            {rest.slice(4, 7).map((a) => <StoryCard key={a.id} a={a} variant="row" />)}
          </div>
        </div>
        <div className="grid content-start gap-5">
          {top.slice(0, 2).map((a) => <StoryCard key={a.id} a={a} />)}
        </div>
        <div className="grid content-start gap-5">
          <SideAd lang={lang} slot="right-rail" />
          <aside aria-labelledby="latest-h" className="rounded border border-line p-4">
            <h2 id="latest-h" className={cx("mb-1 text-lg font-bold", headFont(lang))}>{d.latest}</h2>
            {latest.map((a) => <StoryCard key={a.id} a={a} variant="compact" />)}
            <Link href={href(lang, "/latest")} className="mt-2 inline-block text-sm font-medium text-brand-ink hover:underline">{d.viewAll} →</Link>
          </aside>
        </div>
      </section>

      <AdBand lang={lang} slot="billboard" size="970×250 / 300×250" h="h-[160px] sm:h-[250px]" className="my-4 [&>div]:max-w-[970px]" />

      <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {top.slice(2, 4).concat(exclusive.filter((x) => !top.includes(x)).slice(0, 2)).map((a) => <StoryCard key={a.id} a={a} />)}
      </section>

      <AdBand lang={lang} slot="mid-leaderboard" size="728×90 / 320×100" className="mt-6" />

      <section className="mt-4 rounded-lg bg-ink p-5 text-white">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <h2 className={cx("text-2xl font-bold", headFont(lang))}>{d.tv}</h2>
          <Link href={href(lang, "/tv")} className="text-sm font-medium text-white/80 hover:text-white">{d.viewAll} →</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {shows.map((s) => {
            const ep = episodes.find((e) => e.show === s.slug)!;
            return (
              <Link key={s.slug} href={href(lang, `/tv/${s.slug}`)} className="group rounded-md bg-white/5 p-3 hover:bg-white/10">
                <div className="relative aspect-video rounded" style={{ background: `linear-gradient(135deg, ${s.tone[0]}, ${s.tone[1]})` }}>
                  <span className="absolute bottom-2 left-2 rounded bg-black/60 px-1.5 py-0.5 font-mono text-xs">{num(lang, ep.minutes)}:00</span>
                </div>
                <div className="mt-2 text-xs uppercase tracking-wide text-white/60">{s.name[lang]} · {s.format[lang]}</div>
                <div className={cx("font-semibold group-hover:underline", headFont(lang))}>{ep.title[lang]}</div>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_20rem]">
        <div className="grid gap-10">
          {sectionBlocks.flatMap(({ cat, items }, i) => {
            const block = (
              <section key={cat.slug}>
                <SectionHead lang={lang} title={cat.name[lang]} link={href(lang, `/category/${cat.slug}`)} />
                <div className="grid gap-x-6 sm:grid-cols-2">
                  {items.slice(0, 4).map((a) => <StoryCard key={a.id} a={a} variant="row" />)}
                </div>
              </section>
            );
            // In-feed ad after every second section block.
            return i % 2 === 1 && i < sectionBlocks.length - 1 ? [block, <AdBand key={`feed-${i}`} lang={lang} slot="in-feed" size="728×90 / 320×100" className="!py-0" />] : [block];
          })}
        </div>
        <aside className="grid content-start gap-8">
          <section className="rounded border-2 border-brand p-4">
            <h2 className={cx("text-lg font-bold text-brand-ink", headFont(lang))}>{d.factCheck}</h2>
            {facts.slice(0, 4).map((a) => <StoryCard key={a.id} a={a} variant="compact" />)}
            <Link href={href(lang, "/fact-check")} className="text-sm font-medium text-brand-ink hover:underline">{d.viewAll} →</Link>
          </section>
          <SideAd lang={lang} slot="sidebar" />
          {opinion.length > 0 && (
            <section>
              <SectionHead lang={lang} title={d.opinion} link={href(lang, "/category/opinion")} />
              {opinion.slice(0, 4).map((a) => <StoryCard key={a.id} a={a} variant="compact" />)}
            </section>
          )}
          <section>
            <SectionHead lang={lang} title={d.country} link={href(lang, "/country")} />
            <ul className="flex flex-wrap gap-2">
              {divisions.map((dv) => (
                <li key={dv.slug}><Link href={href(lang, `/country#${dv.slug}`)} className="inline-block rounded-full border border-line px-3 py-1 text-sm hover:border-ink">{dv.name[lang]}</Link></li>
              ))}
            </ul>
          </section>
          {sponsored && (
            <section className="rounded bg-wash p-4">
              <StoryCard a={sponsored} variant="compact" />
            </section>
          )}
          <NewsletterBox lang={lang} />
          <PollBox lang={lang} />
          <MarketBox lang={lang} />
          <div className="lg:sticky lg:top-16"><SideAd lang={lang} slot="half-page" size="300×600" h="h-[600px]" /></div>
        </aside>
      </div>

      <AdBand lang={lang} slot="bottom-leaderboard" size="728×90 / 320×100" className="mt-8" />
    </div>
  );
}
