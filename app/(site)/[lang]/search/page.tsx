import { SearchClient } from "@/components/site/client";
import { cx, headFont } from "@/components/site/ui";
import { articlePath, byLang, categories, findAuthor, findDistrict } from "@/lib/data";
import { fmtDateTime, href, t, type Lang } from "@/lib/i18n";

export default async function SearchPage({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<{ q?: string }> }) {
  const lang = (await params).lang as Lang;
  const q = (await searchParams).q ?? "";
  const items = byLang(lang).map((a) => ({
    title: a.title,
    summary: a.summary,
    href: href(lang, articlePath(a)),
    section: categories.find((c) => c.slug === a.section)?.name[lang] ?? "",
    district: a.district ? findDistrict(a.district)?.name[lang] ?? "" : "",
    author: findAuthor(a.author)?.name[lang] ?? "",
    date: fmtDateTime(lang, a.published),
    tags: a.tags.join(" "),
  }));
  return (
    <div className="mx-auto max-w-3xl py-8">
      <h1 className={cx("mb-4 text-3xl font-bold", headFont(lang))}>{t(lang).search}</h1>
      <SearchClient lang={lang} items={items} initial={q} />
    </div>
  );
}
