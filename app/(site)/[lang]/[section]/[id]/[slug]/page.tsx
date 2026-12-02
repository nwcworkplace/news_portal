import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { cx } from "@/components/site/ui";
import { AdBand, Headline, L, ListItem, NumberedList, SectionTitle, SideAd, Thumb, Tile, catName } from "@/components/site/portal";
import { ArticleTools, HistoryRecorder, Paywall, Reactions, ReadingProgress, ShareIcons, Tabs } from "@/components/site/widgets";
import { Comments } from "@/components/site/live";
import { articlePath, articles, byLang, categories, findArticle, findAuthor, findById, findDistrict, ratings, readingMinutes, shows } from "@/lib/data";
import { fmtDateTime, href, num, t, type Lang } from "@/lib/i18n";

type P = { params: Promise<{ lang: string; section: string; id: string; slug: string }> };

export const dynamicParams = false;
export function generateStaticParams({ params }: { params: { lang: string } }) {
  return articles.filter((a) => a.lang === params.lang).map((a) => ({ section: a.section, id: String(a.id), slug: a.slug }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, id } = await params;
  const a = findArticle(lang as Lang, Number(id));
  if (!a) return {};
  const other = a.counterpart ? findById(a.counterpart) : undefined;
  const self = href(a.lang, articlePath(a));
  const languages: Record<string, string> = { [a.lang === "bn" ? "bn-BD" : "en"]: self };
  if (other) languages[other.lang === "bn" ? "bn-BD" : "en"] = href(other.lang, articlePath(other));
  return {
    title: a.title,
    description: a.summary,
    alternates: { canonical: self, languages },
    openGraph: { type: "article", title: a.title, description: a.summary, publishedTime: a.published, modifiedTime: a.updated ?? a.published, section: a.section, tags: a.tags },
    twitter: { card: "summary_large_image", title: a.title, description: a.summary },
    robots: a.type === "sponsored" ? { index: true, follow: false } : undefined,
  };
}

export default async function ArticlePage({ params }: P) {
  const { lang: l, section, id, slug } = await params;
  const lang = l as Lang;
  const a = findArticle(lang, Number(id));
  if (!a) notFound();
  if (a.slug !== slug || a.section !== section) permanentRedirect(href(lang, articlePath(a)));

  const d = t(lang);
  const author = findAuthor(a.author)!;
  const dist = a.district ? findDistrict(a.district) : undefined;
  const cat = categories.find((c) => c.slug === a.section);
  const other = a.counterpart ? findById(a.counterpart) : undefined;
  const related = byLang(lang).filter((x) => x.id !== a.id && (x.section === a.section || x.tags.some((tg) => a.tags.includes(tg)))).slice(0, 4);
  const latest = byLang(lang).filter((x) => x.id !== a.id).slice(0, 5);
  const readAlso = related.slice(0, 2);
  const show = a.show ? shows.find((s) => s.slug === a.show) : undefined;
  const url = `https://truenews.press${href(lang, articlePath(a))}`;
  // Exclusive stories are premium in the demo, to show the metered paywall.
  const premium = !!a.exclusive;
  // Brand safety: paid ads stay off stories about death, disasters, crime or courts.
  const sensitive = !!a.breaking || a.section === "law-crime" || /ঘূর্ণিঝড়|দুর্ঘটনা|নিহত|মৃত্যু|হত্যা|cyclone|killed|death|murder|flood/i.test(`${a.title} ${a.summary}`);
  const more = byLang(lang).filter((x) => x.id !== a.id && x.section === a.section && !related.includes(x)).slice(0, 8);
  const popular = byLang(lang).filter((x) => x.id !== a.id).sort((p, q) => ((q.id * 7) % 13) - ((p.id * 7) % 13)).slice(0, 5);

  const jsonLd = a.factcheck
    ? {
        "@context": "https://schema.org",
        "@type": "ClaimReview",
        url,
        claimReviewed: a.factcheck.claim,
        datePublished: a.published,
        author: { "@id": "https://truenews.press/#org" },
        reviewRating: { "@type": "Rating", alternateName: ratings[a.factcheck.rating].label.en },
        itemReviewed: { "@type": "Claim", appearance: a.factcheck.source },
      }
    : {
        "@context": "https://schema.org",
        "@type": a.type === "video" ? "VideoObject" : "NewsArticle",
        headline: a.title,
        name: a.title,
        description: a.summary,
        datePublished: a.published,
        dateModified: a.updated ?? a.published,
        uploadDate: a.published,
        inLanguage: lang === "bn" ? "bn-BD" : "en",
        author: author.generic ? { "@id": "https://truenews.press/#org" } : { "@type": "Person", name: author.name[lang], url: `https://truenews.press${href(lang, `/author/${author.slug}`)}` },
        publisher: { "@id": "https://truenews.press/#org" },
        mainEntityOfPage: url,
        image: [`https://truenews.press/og/${a.id}.jpg`],
        ...(premium ? { isAccessibleForFree: false, hasPart: { "@type": "WebPageElement", isAccessibleForFree: false, cssSelector: ".paywalled" } } : {}),
      };

  const kicker = a.shoulder ?? cat?.name[lang];
  const sectionLink = href(lang, a.section === "fact-check" ? "/fact-check" : a.section === "country" ? "/country" : `/category/${a.section}`);
  const paras = a.body.map((p, i) => (
    <div key={i}>
      <p>{p}</p>
      {i === 0 && readAlso[0] && <ReadAlso lang={lang} a={readAlso[0]} />}
      {i === 1 && a.type !== "sponsored" && <AdBand lang={lang} slot="article-inline" sensitive={sensitive} section={a.section} size="300×250 / fluid" h="h-[250px]" className="[&>div]:max-w-[300px]" />}
      {i === 2 && readAlso[1] && <ReadAlso lang={lang} a={readAlso[1]} />}
    </div>
  ));

  return (
    <div>
      <ReadingProgress />
      <HistoryRecorder id={a.id} />
      <AdBand lang={lang} slot="article-top" sensitive={sensitive} section={a.section} />
      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <article className="min-w-0">
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
          <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
            <Link href={href(lang, "/")} className="hover:underline">{d.home}</Link> ›{" "}
            <Link href={sectionLink} className="font-semibold text-[#D40000] hover:underline">{cat?.name[lang]}</Link>
            {dist && <> › <Link href={href(lang, `/country/${dist.slug}`)} className="hover:underline">{dist.name[lang]}</Link></>}
          </nav>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-semibold">
            {a.breaking && <span className="rounded bg-[#D40000] px-2 py-0.5 text-white">{d.breaking}</span>}
            {a.exclusive && <span className="rounded bg-slate-900 px-2 py-0.5 text-white">{L(lang, "এক্সক্লুসিভ", "Exclusive")}</span>}
            {premium && <span className="rounded bg-amber-100 px-2 py-0.5 text-amber-900">⭐ {L(lang, "প্রিমিয়াম", "Premium")}</span>}
            {a.type === "explainer" && <span className="rounded bg-slate-100 px-2 py-0.5">{L(lang, "ব্যাখ্যা", "Explainer")}</span>}
            {a.type === "sponsored" && <span className="rounded bg-amber-100 px-2 py-0.5 text-amber-900">{d.sponsored}{a.sponsor ? ` · ${a.sponsor}` : ""}</span>}
          </div>
          {kicker && <p className={cx("mt-2 text-[1.05rem] font-semibold text-[#D40000]", lang === "bn" ? "font-bn" : "font-sans")}>{kicker}</p>}
          <h1 className={cx("mt-1 text-[1.9rem] font-bold leading-tight text-slate-900 sm:text-[2.5rem]", lang === "bn" ? "font-bn" : "font-sans")}>{a.title}</h1>
          {a.type !== "news" && <p className="mt-3 text-lg text-slate-600">{a.summary}</p>}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-y border-slate-200 py-3">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="grid h-11 w-11 place-items-center rounded-full bg-slate-100 text-lg font-bold text-slate-500">{author.name[lang].slice(0, 1)}</span>
              <div className="text-sm">
                <Link href={href(lang, `/author/${author.slug}`)} className="font-semibold hover:underline">{author.name[lang]}</Link>
                {dist && <span className="text-slate-600">, {dist.name[lang]}</span>}
                <p className="text-slate-500">
                  {d.published}: <time dateTime={a.published}>{fmtDateTime(lang, a.published)}</time>
                  {a.updated && <> · {d.updated}: <time dateTime={a.updated}>{fmtDateTime(lang, a.updated)}</time></>}
                </p>
              </div>
            </div>
            <ShareIcons lang={lang} title={a.title} path={href(lang, articlePath(a))} />
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <a href="https://news.google.com/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-3 py-1.5 text-sm font-semibold hover:border-slate-900 print:hidden">
              <span aria-hidden="true" className="flex gap-0.5"><i className="h-2 w-2 rounded-full bg-[#4285F4]" /><i className="h-2 w-2 rounded-full bg-[#EA4335]" /><i className="h-2 w-2 rounded-full bg-[#FBBC05]" /><i className="h-2 w-2 rounded-full bg-[#34A853]" /></span>
              {L(lang, "গুগল নিউজে ফলো করুন", "Follow on Google News")}
            </a>
            <span className="text-sm text-slate-500">{num(lang, readingMinutes(a))} {d.minRead}{other && <> · <Link href={href(other.lang, articlePath(other))} hrefLang={other.lang} lang={other.lang} className="font-semibold text-[#B00000] hover:underline">{d.readOther} →</Link></>}</span>
          </div>

          <figure className="mt-5">
            <Thumb tone={a.tone} ratio="aspect-[16/9]" play={a.type === "video"} title={a.caption} />
            <figcaption className="mt-2 border-b border-slate-200 pb-2 text-sm text-slate-500">{a.caption}</figcaption>
          </figure>

          <div className="mt-4"><ArticleTools lang={lang} id={a.id} text={`${a.title}। ${a.body.join(" ")}`} /></div>

          {show && (
            <p className="mt-4 rounded bg-slate-50 p-3 text-sm">
              {d.tv}: <Link href={href(lang, `/tv/${show.slug}`)} className="font-semibold text-[#B00000] hover:underline">{show.name[lang]}</Link>
              {" "}· {L(lang, "ইউটিউব প্লেয়ার ট্যাপ করলে লোড হয়", "The YouTube player loads only when tapped")}
            </p>
          )}

          {a.factcheck && (
            <section aria-label={d.factCheck} className="mt-6 rounded-lg border-2 border-slate-900 p-5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm font-semibold uppercase tracking-wide">{d.verdict}</span>
                <span className={cx("rounded px-3 py-1 text-lg font-bold text-white", ratings[a.factcheck.rating].tone)}>{ratings[a.factcheck.rating].label[lang]}</span>
                <span className="text-sm text-slate-500">{ratings[a.factcheck.rating].meaning[lang]}</span>
              </div>
              <dl className="mt-4 grid gap-3 text-[0.98rem]">
                <div><dt className="font-semibold">{d.claim}</dt><dd>{a.factcheck.claim}</dd></div>
                <div><dt className="font-semibold">{d.claimSource}</dt><dd>{a.factcheck.source}</dd></div>
                <div><dt className="font-semibold">{d.method}</dt><dd>{a.factcheck.method}</dd></div>
                <div><dt className="font-semibold">{d.evidence}</dt><dd><ul className="list-disc pl-5">{a.factcheck.evidence.map((e) => <li key={e}>{e}</li>)}</ul></dd></div>
              </dl>
            </section>
          )}

          <div className="news-body mt-5 max-w-[44rem]">
            {premium ? <><div>{paras[0]}</div><Paywall lang={lang} id={a.id}>{paras.slice(1)}</Paywall></> : paras}
          </div>

          {a.type === "opinion" && <p className="mt-2 border-l-4 border-slate-200 pl-3 text-sm italic text-slate-500">{d.opinionNote}</p>}
          {a.aiAssisted && <p className="mt-3 rounded bg-slate-50 p-3 text-sm text-slate-600">🤖 {d.aiNote}</p>}
          {a.correction && (
            <aside className="mt-6 rounded border-l-4 border-[#D40000] bg-[#FCEBEB] p-4 text-sm">
              <b>{d.correction} ({fmtDateTime(lang, a.correction.date)}):</b> {a.correction.text}
            </aside>
          )}

          <a href="https://whatsapp.com/channel/" target="_blank" rel="noopener noreferrer" className="mt-6 flex items-center gap-3 rounded border border-[#25D366] bg-[#25D366]/10 p-3 text-sm font-semibold print:hidden">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#25D366] text-white" aria-hidden="true">✆</span>
            {L(lang, "ট্রু নিউজের হোয়াটসঅ্যাপ চ্যানেল ফলো করুন", "Follow the True News WhatsApp channel")}
          </a>

          {a.tags.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold">{L(lang, "বিষয়:", "Topics:")}</span>
              {a.tags.map((tg) => <Link key={tg} href={href(lang, `/search?q=${encodeURIComponent(tg)}`)} className="rounded-full border border-slate-300 px-3 py-1 text-sm hover:border-[#D40000] hover:text-[#B00000]">{tg}</Link>)}
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4">
            <ShareIcons lang={lang} title={a.title} path={href(lang, articlePath(a))} />
            <Link href={href(lang, `/complaints?article=${a.id}`)} className="text-sm font-medium text-[#B00000] hover:underline print:hidden">{d.reportError}</Link>
          </div>

          <div className="mt-8"><Reactions lang={lang} id={a.id} /></div>
          <div className="mt-8"><Comments lang={lang} articleId={a.id} /></div>
        </article>

        <aside className="grid content-start gap-6 print:hidden">
          <SideAd lang={lang} slot="article-sidebar" sensitive={sensitive} section={a.section} />
          <Tabs
            tabs={[
              { label: d.latest, content: <NumberedList items={latest} /> },
              { label: L(lang, "সর্বাধিক পঠিত", "Most read"), content: <NumberedList items={popular} /> },
            ]}
          />
          {related.length > 0 && (
            <section>
              <SectionTitle lang={lang} title={d.related} />
              {related.map((r) => <ListItem key={r.id} a={r} summary={false} />)}
            </section>
          )}
          <div className="lg:sticky lg:top-16"><SideAd lang={lang} slot="article-half-page" sensitive={sensitive} section={a.section} size="300×600" h="h-[600px]" /></div>
        </aside>
      </div>

      {more.length > 0 && (
        <section className="mt-10">
          <SectionTitle lang={lang} title={`${L(lang, "আরও", "More in")} ${catName(a.section, lang)}`} link={sectionLink} />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{more.map((r) => <Tile key={r.id} a={r} summary={false} size="sm" />)}</div>
        </section>
      )}
    </div>
  );
}

function ReadAlso({ lang, a }: { lang: Lang; a: Parameters<typeof Headline>[0]["a"] }) {
  return (
    <aside className="my-5 flex gap-3 border-y border-slate-200 py-3 print:hidden" aria-label={L(lang, "আরও পড়ুন", "Read also")}>
      <span className="shrink-0 text-sm font-bold text-[#D40000]">{L(lang, "আরও পড়ুন", "Read also")}</span>
      <div className="flex min-w-0 flex-1 gap-3">
        <Link href={href(lang, articlePath(a))} tabIndex={-1} aria-hidden="true" className="w-24 shrink-0"><Thumb tone={a.tone} /></Link>
        <Headline a={a} size="sm" className="!text-[1rem]" />
      </div>
    </aside>
  );
}
