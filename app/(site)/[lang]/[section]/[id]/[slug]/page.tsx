import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { AdSlot, Photo, StoryCard, cx, headFont } from "@/components/site/ui";
import { ShareBar } from "@/components/site/client";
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
  const show = a.show ? shows.find((s) => s.slug === a.show) : undefined;
  const url = `https://truenews.press${href(lang, articlePath(a))}`;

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
      };

  return (
    <div className="grid gap-10 py-6 lg:grid-cols-[1fr_20rem]">
      <article className="min-w-0">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link href={href(lang, "/")} className="hover:underline">{d.home}</Link> ›{" "}
          <Link href={href(lang, a.section === "fact-check" ? "/fact-check" : a.section === "country" ? "/country" : `/category/${a.section}`)} className="hover:underline">{cat?.name[lang]}</Link>
          {dist && <> › <Link href={href(lang, `/country/${dist.slug}`)} className="hover:underline">{dist.name[lang]}</Link></>}
        </nav>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold">
          {a.breaking && <span className="rounded bg-brand px-2 py-0.5 text-white">{d.breaking}</span>}
          {a.exclusive && <span className="rounded bg-ink px-2 py-0.5 text-white">{lang === "bn" ? "এক্সক্লুসিভ" : "Exclusive"}</span>}
          {a.type === "opinion" && <span className="rounded bg-wash px-2 py-0.5">{d.opinion}</span>}
          {a.type === "explainer" && <span className="rounded bg-wash px-2 py-0.5">{lang === "bn" ? "ব্যাখ্যা" : "Explainer"}</span>}
          {a.type === "sponsored" && <span className="rounded bg-amber-100 px-2 py-0.5 text-amber-900">{d.sponsored}{a.sponsor ? ` · ${a.sponsor}` : ""}</span>}
          {a.shoulder && <span className="uppercase tracking-wide text-brand-ink">{a.shoulder}</span>}
        </div>

        <h1 className={cx("mt-2 text-3xl font-bold leading-tight sm:text-[2.6rem]", headFont(lang))}>{a.title}</h1>
        <p className="mt-3 text-lg text-muted">{a.summary}</p>

        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 border-y border-line py-3 text-sm">
          <Link href={href(lang, `/author/${author.slug}`)} className="font-semibold hover:underline">
            {author.name[lang]}{author.generic && dist ? `, ${dist.name[lang]}` : ""}
          </Link>
          <span className="text-muted">{d.published}: <time dateTime={a.published}>{fmtDateTime(lang, a.published)}</time></span>
          {a.updated && <span className="text-muted">{d.updated}: <time dateTime={a.updated}>{fmtDateTime(lang, a.updated)}</time></span>}
          <span className="text-muted">{num(lang, readingMinutes(a))} {d.minRead}</span>
          {other && <Link href={href(other.lang, articlePath(other))} hrefLang={other.lang} lang={other.lang} className="ml-auto font-semibold text-brand-ink hover:underline">{d.readOther} →</Link>}
        </div>

        <figure className="mt-5">
          <Photo a={a} />
          <figcaption className="mt-2 text-sm text-muted">{a.caption}</figcaption>
        </figure>

        {show && (
          <p className="mt-4 rounded bg-wash p-3 text-sm">
            {d.tv}: <Link href={href(lang, `/tv/${show.slug}`)} className="font-semibold text-brand-ink hover:underline">{show.name[lang]}</Link>
            {" "}· YouTube facade embed (the player loads only when tapped)
          </p>
        )}

        {a.factcheck && (
          <section aria-label={d.factCheck} className="mt-6 rounded-lg border-2 border-ink p-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-semibold uppercase tracking-wide">{d.verdict}</span>
              <span className={cx("rounded px-3 py-1 text-lg font-bold text-white", ratings[a.factcheck.rating].tone)}>{ratings[a.factcheck.rating].label[lang]}</span>
              <span className="text-sm text-muted">{ratings[a.factcheck.rating].meaning[lang]}</span>
            </div>
            <dl className="mt-4 grid gap-3 text-[0.98rem]">
              <div><dt className="font-semibold">{d.claim}</dt><dd>{a.factcheck.claim}</dd></div>
              <div><dt className="font-semibold">{d.claimSource}</dt><dd>{a.factcheck.source}</dd></div>
              <div><dt className="font-semibold">{d.method}</dt><dd>{a.factcheck.method}</dd></div>
              <div><dt className="font-semibold">{d.evidence}</dt><dd><ul className="list-disc pl-5">{a.factcheck.evidence.map((e) => <li key={e}>{e}</li>)}</ul></dd></div>
            </dl>
          </section>
        )}

        <div className="news-body mt-6 max-w-[42rem]">
          {a.body.map((p, i) => (
            <div key={i}>
              <p>{p}</p>
              {i === 1 && a.body.length > 2 && a.type !== "sponsored" && <AdSlot lang={lang} size="300×250 / fluid" className="my-6 h-28" />}
            </div>
          ))}
        </div>

        {a.type === "opinion" && <p className="mt-2 border-l-4 border-line pl-3 text-sm italic text-muted">{d.opinionNote}</p>}
        {a.aiAssisted && <p className="mt-3 rounded bg-wash p-3 text-sm text-muted">{d.aiNote}</p>}

        {a.correction && (
          <aside className="mt-6 rounded border-l-4 border-brand bg-brand-soft p-4 text-sm">
            <b>{d.correction} ({fmtDateTime(lang, a.correction.date)}):</b> {a.correction.text}
          </aside>
        )}

        <div className="mt-6 flex flex-wrap gap-2">
          {a.tags.map((tg) => <Link key={tg} href={href(lang, `/search?q=${encodeURIComponent(tg)}`)} className="rounded-full bg-wash px-3 py-1 text-sm hover:bg-line">#{tg}</Link>)}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
          <ShareBar lang={lang} title={a.title} path={href(lang, articlePath(a))} />
          <Link href={href(lang, `/complaints?article=${a.id}`)} className="text-sm font-medium text-brand-ink hover:underline">{d.reportError}</Link>
        </div>

        {related.length > 0 && (
          <section className="mt-10">
            <h2 className={cx("mb-3 border-b-2 border-ink pb-1 text-xl font-bold", headFont(lang))}>{d.related}</h2>
            <div className="grid gap-6 sm:grid-cols-2">{related.map((r) => <StoryCard key={r.id} a={r} />)}</div>
          </section>
        )}
      </article>

      <aside className="grid content-start gap-6">
        <AdSlot lang={lang} size="300×250" className="h-[250px]" />
        <section className="rounded border border-line p-4">
          <h2 className={cx("text-lg font-bold", headFont(lang))}>{d.latest}</h2>
          {latest.map((x) => <StoryCard key={x.id} a={x} variant="compact" />)}
        </section>
      </aside>
    </div>
  );
}
