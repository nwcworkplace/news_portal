import Link from "next/link";
import { AdBand, Headline, L, Lead, ListItem, NumberedList, Overlay, PrayerWeather, SectionBox, SectionTitle, SideAd, Tile, Time, VideoCard, catName } from "@/components/site/portal";
import { AreaPicker, Scroller, Tabs } from "@/components/site/widgets";
import { MarketBox, NewsletterBox, PollBox, ScoreBox } from "@/components/site/live";
import { byLang, divisions, episodes, liveBlogs, shows } from "@/lib/data";
import { videoItems } from "@/lib/filler";
import { href, num, t, type Lang } from "@/lib/i18n";

const TOPICS = {
  bn: ["ঘূর্ণিঝড়", "বিজয় দিবস", "স্থানীয় নির্বাচন", "বায়ুদূষণ", "ডলারের দাম", "শীত", "বইমেলা", "ভর্তি পরীক্ষা", "রেমিট্যান্স", "সুন্দরবন", "ফ্যাক্ট চেক", "ক্রিকেট"],
  en: ["Cyclone", "Victory Day", "Local elections", "Air pollution", "Dollar rate", "Winter", "Book fair", "Admissions", "Remittance", "Sundarbans", "Fact check", "Cricket"],
};

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  const d = t(lang);
  const all = byLang(lang).filter((a) => a.type !== "sponsored");
  const used = new Set<number>();
  const take = (pred: (a: (typeof all)[number]) => boolean, n: number) => {
    const out = all.filter((a) => !used.has(a.id) && pred(a)).slice(0, n);
    out.forEach((a) => used.add(a.id));
    return out;
  };
  const news = (a: (typeof all)[number]) => a.type !== "opinion" && a.type !== "factcheck";

  const [lead] = take((a) => !!a.breaking, 1).concat(take(news, 1));
  const row3 = take(news, 3);
  const textRow = take(news, 3);
  const left = take(news, 4);
  const right = take(news, 2);
  const latest = byLang(lang).slice(0, 8);
  const mostRead = [...all].sort((a, b) => ((b.id * 7) % 13) - ((a.id * 7) % 13)).slice(0, 6);
  const discussed = all.filter((a) => a.type === "opinion" || a.exclusive || a.factcheck).concat(all.slice(10, 16)).slice(0, 6);
  const country = all.filter((a) => a.section === "country");
  const sports = all.filter((a) => a.section === "sports");
  const opinion = all.filter((a) => a.type === "opinion");
  const facts = all.filter((a) => a.type === "factcheck");
  const videos = videoItems.filter((v) => v.lang === lang);
  const live = liveBlogs.cyclone;
  const sponsored = byLang(lang).find((a) => a.type === "sponsored");
  const boxes = (lang === "bn"
    ? ["politics", "economy", "international", "entertainment", "education", "technology", "health", "environment", "probash"]
    : ["national", "politics", "economy", "international", "education", "technology", "environment", "probash"]
  ).map((s) => ({ s, items: all.filter((a) => a.section === s && !used.has(a.id)).slice(0, 4) })).filter((b) => b.items.length > 0);
  const divs = divisions.map((dv) => ({ slug: dv.slug, name: dv.name[lang], districts: dv.districts.map((x) => ({ slug: x.slug, name: x.name[lang] })) }));

  return (
    <div className="pb-6">
      <AdBand lang={lang} />

      {live.status === "live" && (
        <Link href={href(lang, "/live/cyclone")} className="mb-4 flex items-center gap-3 border-l-4 border-[#D40000] bg-[#FCEBEB] px-4 py-2.5 hover:bg-[#f8dcdc]">
          <span className="flex shrink-0 items-center gap-1.5 text-sm font-bold text-[#B00000]"><span className="h-2 w-2 animate-pulse rounded-full bg-[#D40000] motion-reduce:animate-none" />{d.live}</span>
          <span className="font-semibold">{live.title[lang]}</span>
        </Link>
      )}

      {/* Top: left list · centre lead · right rail */}
      <section className="grid gap-6 lg:grid-cols-[1fr_2.1fr_1fr]">
        <div className="order-2 min-w-0 lg:order-1 lg:border-r lg:border-slate-200 lg:pr-5">
          {left.map((a) => <ListItem key={a.id} a={a} summary={false} />)}
        </div>
        <div className="order-1 min-w-0 lg:order-2">
          {lead && <Lead a={lead} />}
          <div className="mt-5 grid gap-5 border-t border-slate-200 pt-5 sm:grid-cols-3">
            {row3.map((a) => <Tile key={a.id} a={a} summary={false} size="sm" />)}
          </div>
          <div className="mt-5 grid gap-5 border-t border-slate-200 pt-4 sm:grid-cols-3">
            {textRow.map((a) => <div key={a.id}><Headline a={a} size="sm" /><p className="mt-1 line-clamp-2 text-[0.88rem] text-slate-600">{a.summary}</p><Time a={a} /></div>)}
          </div>
        </div>
        <aside className="order-3 grid min-w-0 content-start gap-5 lg:border-l lg:border-slate-200 lg:pl-5">
          <SideAd lang={lang} />
          {right.map((a) => <Tile key={a.id} a={a} summary={false} size="sm" />)}
        </aside>
      </section>

      <AdBand lang={lang} size="970×250" h="h-[160px] sm:h-[250px]" className="[&>div]:max-w-[970px]" />

      {/* Topics */}
      <section className="flex items-center gap-4 border-y border-slate-200 py-3">
        <h2 className="shrink-0 font-bold text-[#D40000]">{L(lang, "আলোচিত বিষয়", "Trending topics")}</h2>
        <Scroller label={L(lang, "আলোচিত বিষয়", "Trending topics")} className="min-w-0 flex-1 px-4">
          {TOPICS[lang].map((tp) => (
            <Link key={tp} href={href(lang, `/search?q=${encodeURIComponent(tp)}`)} className="shrink-0 snap-start rounded-full border border-slate-300 px-4 py-1.5 text-[0.92rem] hover:border-[#D40000] hover:text-[#B00000]">{tp}</Link>
          ))}
        </Scroller>
      </section>

      {/* Video strip */}
      <section className="-mx-4 mt-8 bg-slate-900 px-4 py-6 sm:mx-0 sm:rounded">
        <h2 className="mb-4 flex items-center justify-between text-[1.4rem] font-bold text-white">
          <Link href={href(lang, "/tv")} className="flex items-center gap-2 hover:opacity-80"><span className="grid h-7 w-7 place-items-center rounded-full bg-[#D40000] text-sm">▶</span>{L(lang, "ভিডিও", "Video")} ›</Link>
          <span className="text-xs font-normal text-white/60">{L(lang, "ট্রু নিউজ টিভি", "True News TV")}</span>
        </h2>
        <Scroller label={L(lang, "ভিডিও", "Video")} dark className="px-1">
          {videos.map((v) => <VideoCard key={v.id} v={v} lang={lang} dark />)}
        </Scroller>
      </section>

      {/* Promo tiles */}
      <section className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-5">
        {[
          ["/epaper", "📰", L(lang, "ই-পেপার", "E-paper"), L(lang, "আজকের সংস্করণ", "Today's edition")],
          ["/membership", "⭐", L(lang, "সদস্য হোন", "Become a member"), L(lang, "বিজ্ঞাপনমুক্ত পড়ুন", "Ad-free reading")],
          ["/jobs", "💼", L(lang, "চাকরি", "Jobs"), L(lang, "নতুন বিজ্ঞপ্তি", "New openings")],
          ["/assistant", "🤖", L(lang, "এআই সহকারী", "AI assistant"), L(lang, "খবর জিজ্ঞেস করুন", "Ask about the news")],
          ["/send-news", "📣", L(lang, "খবর পাঠান", "Send news"), L(lang, "ছবি ও তথ্য দিন", "Share tips and photos")],
        ].map(([p, i, a, b]) => (
          <Link key={p} href={href(lang, p)} className="flex items-center gap-3 rounded border border-slate-200 p-3 hover:border-[#D40000]">
            <span className="text-2xl" aria-hidden="true">{i}</span>
            <span><span className="block font-bold">{a}</span><span className="text-xs text-slate-500">{b}</span></span>
          </Link>
        ))}
      </section>

      {/* Most read · sports · ad */}
      <section className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.4fr_0.9fr]">
        <Tabs
          tabs={[
            { label: d.latest, content: <NumberedList items={latest.slice(0, 6)} /> },
            { label: L(lang, "সর্বাধিক পঠিত", "Most read"), content: <NumberedList items={mostRead} /> },
            { label: L(lang, "আলোচিত", "Discussed"), content: <NumberedList items={discussed} /> },
          ]}
        />
        <div className="min-w-0">
          <SectionTitle lang={lang} title={catName(lang === "bn" ? "sports" : "education", lang)} link={href(lang, `/category/${lang === "bn" ? "sports" : "education"}`)} />
          {(lang === "bn" ? sports : all.filter((a) => a.section === "education")).slice(0, 1).map((a) => <Overlay key={a.id} a={a} />)}
          <div className="mt-3 grid gap-x-5 sm:grid-cols-2">
            {(lang === "bn" ? sports : all.filter((a) => a.section === "education")).slice(1, 5).map((a) => <ListItem key={a.id} a={a} summary={false} />)}
          </div>
        </div>
        <div className="grid content-start gap-5">
          <ScoreBox lang={lang} />
          <SideAd lang={lang} size="300×250" />
        </div>
      </section>

      {/* Bangladesh with area picker */}
      <section className="mt-10">
        <SectionTitle lang={lang} title={L(lang, "সারাদেশ", "Bangladesh")} link={href(lang, "/country")} />
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr_0.9fr]">
          <div className="min-w-0">{country[0] && <Tile a={country[0]} size="lg" />}</div>
          <div className="min-w-0">{country.slice(1, 5).map((a) => <ListItem key={a.id} a={a} summary={false} />)}</div>
          <div className="grid content-start gap-4">
            <AreaPicker lang={lang} divisions={divs} />
            <ul className="flex flex-wrap gap-1.5">
              {divisions.map((dv) => <li key={dv.slug}><Link href={href(lang, `/country#${dv.slug}`)} className="inline-block rounded-full bg-slate-100 px-3 py-1 text-sm hover:bg-[#FCEBEB] hover:text-[#B00000]">{dv.name[lang]}</Link></li>)}
            </ul>
          </div>
        </div>
      </section>

      {/* Opinion + fact check */}
      <section className="mt-10 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="min-w-0">
          <SectionTitle lang={lang} title={d.opinion} link={href(lang, "/category/opinion")} />
          <div className="grid gap-5 sm:grid-cols-3">
            {opinion.slice(0, 3).map((a) => (
              <article key={a.id} className="rounded bg-slate-50 p-4">
                <span aria-hidden="true" className="mb-2 grid h-12 w-12 place-items-center rounded-full text-lg font-bold text-white" style={{ background: `linear-gradient(135deg, ${a.tone[0]}, ${a.tone[1]})` }}>“</span>
                <Headline a={a} size="sm" />
                <p className="mt-2 line-clamp-3 text-sm text-slate-600">{a.summary}</p>
              </article>
            ))}
          </div>
        </div>
        <section className="rounded border-2 border-[#D40000] p-4">
          <h2 className="mb-2 flex items-center gap-2 text-[1.2rem] font-bold text-[#D40000]">✔ <Link href={href(lang, "/fact-check")} className="hover:underline">{d.factCheck} ›</Link></h2>
          {facts.slice(0, 3).map((a) => <ListItem key={a.id} a={a} summary={false} />)}
        </section>
      </section>

      <AdBand lang={lang} />

      {/* Section boxes */}
      <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {boxes.map(({ s, items }) => <SectionBox key={s} lang={lang} title={catName(s, lang)} link={href(lang, `/category/${s}`)} items={items} />)}
        {sponsored && (
          <section className="min-w-0 rounded bg-amber-50 p-3">
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-amber-800">{d.sponsored}{sponsored.sponsor ? ` · ${sponsored.sponsor}` : ""}</p>
            <Tile a={sponsored} summary={false} size="sm" />
          </section>
        )}
      </div>

      {/* Studio shows */}
      <section className="mt-10">
        <SectionTitle lang={lang} title={d.tv} link={href(lang, "/tv")} />
        <div className="grid gap-5 md:grid-cols-3">
          {shows.map((s) => {
            const ep = episodes.find((e) => e.show === s.slug)!;
            return (
              <Link key={s.slug} href={href(lang, `/tv/${s.slug}`)} className="group grid grid-cols-[8rem_1fr] gap-3">
                <span className="relative aspect-video rounded" style={{ background: `linear-gradient(135deg, ${s.tone[0]}, ${s.tone[1]})` }}>
                  <span className="absolute bottom-1 left-1 rounded bg-black/60 px-1 font-mono text-[0.7rem] text-white">{num(lang, ep.minutes)}:{num(lang, "00")}</span>
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-semibold text-[#D40000]">{s.name[lang]}</span>
                  <span className="font-semibold leading-snug group-hover:text-[#B00000]">{ep.title[lang]}</span>
                  <span className="block text-xs text-slate-500">{s.schedule[lang]}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Widgets */}
      <section className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <PollBox lang={lang} />
        <NewsletterBox lang={lang} />
        <MarketBox lang={lang} />
        <PrayerWeather lang={lang} />
      </section>

      <section className="mt-10">
        <SectionTitle lang={lang} title={d.latest} link={href(lang, "/latest")} />
        <div className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-4">
          {all.filter((a) => !used.has(a.id)).slice(0, 8).map((a) => (
            <article key={a.id} className="border-b border-slate-200 py-3">
              <Headline a={a} size="sm" />
              <Time a={a} />
            </article>
          ))}
        </div>
        <p className="mt-4 text-center"><Link href={href(lang, "/latest")} className="inline-block rounded border border-slate-300 px-8 py-2 font-semibold hover:border-slate-900">{L(lang, "আরও খবর", "More news")}</Link></p>
      </section>
    </div>
  );
}
