import type { Article } from "@/lib/data";
import { byLang, divisions } from "@/lib/data";
import { AdBand, L, ListItem, NumberedList, PageTitle, SectionTitle, SideAd, Tile } from "@/components/site/portal";
import { AreaPicker, LoadMore } from "@/components/site/widgets";
import { t, type Lang } from "@/lib/i18n";

/** Shared portal-style listing for category, district, author, tag and latest pages. */
export function Listing({ lang, title, intro, items, links, area, children }: {
  lang: Lang;
  title: string;
  intro?: string;
  items: Article[];
  links?: { label: string; href: string }[];
  area?: boolean;
  children?: React.ReactNode;
}) {
  const [lead, s1, s2, ...rest] = items;
  const row = rest.slice(0, 4);
  const more = rest.slice(4);
  const popular = byLang(lang).filter((a) => !items.includes(a)).slice(0, 5);
  const divs = divisions.map((dv) => ({ slug: dv.slug, name: dv.name[lang], districts: dv.districts.map((x) => ({ slug: x.slug, name: x.name[lang] })) }));

  return (
    <div className="pb-6">
      <AdBand lang={lang} slot="category-top" />
      <PageTitle lang={lang} title={title} links={links} />
      {intro && <p className="-mt-2 mb-5 max-w-3xl text-slate-600">{intro}</p>}
      {children}

      {items.length === 0 ? (
        <p className="mt-8 rounded border border-dashed border-slate-300 p-6 text-slate-500">{t(lang).noResults}</p>
      ) : (
        <>
          <section className="grid gap-6 lg:grid-cols-[2fr_1fr_1fr]">
            <div className="min-w-0">{lead && <Tile a={lead} size="lg" />}</div>
            <div className="grid min-w-0 content-start gap-5 lg:border-l lg:border-slate-200 lg:pl-5">
              {[s1, s2].filter(Boolean).map((a) => <Tile key={a.id} a={a} summary={false} size="sm" />)}
            </div>
            <div className="grid min-w-0 content-start gap-5 lg:border-l lg:border-slate-200 lg:pl-5">
              {area ? <AreaPicker lang={lang} divisions={divs} /> : <SideAd lang={lang} slot="category-sidebar" />}
            </div>
          </section>

          {row.length > 0 && (
            <section className="mt-6 grid gap-6 border-t border-slate-200 pt-5 sm:grid-cols-2 lg:grid-cols-4">
              {row.map((a) => <Tile key={a.id} a={a} summary={false} size="sm" />)}
            </section>
          )}

          <AdBand lang={lang} slot="category-billboard" size="970×250" h="h-[160px] sm:h-[250px]" className="[&>div]:max-w-[970px]" />

          <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
            <section className="min-w-0">
              <SectionTitle lang={lang} title={`${L(lang, "আরও", "More")} - ${title}`} />
              {more.length === 0 ? (
                <p className="py-4 text-slate-500">{L(lang, "এই বিভাগে আর কোনো খবর নেই।", "No more stories in this section.")}</p>
              ) : (
                <LoadMore label={L(lang, "আরও", "Load more")} initial={8} step={8}>
                  {more.flatMap((a, i) => {
                    const item = <ListItem key={a.id} a={a} />;
                    return i === 4 ? [item, <AdBand key="in-list-ad" lang={lang} slot="category-in-list" size="728×90 / 320×100" />] : [item];
                  })}
                </LoadMore>
              )}
            </section>
            <aside className="grid content-start gap-6">
              {area && <SideAd lang={lang} slot="category-sidebar" />}
              <section>
                <SectionTitle lang={lang} title={L(lang, "সর্বাধিক পঠিত", "Most read")} />
                <NumberedList items={popular} />
              </section>
              <div className="lg:sticky lg:top-16"><SideAd lang={lang} slot="half-page" size="300×600" h="h-[600px]" /></div>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
