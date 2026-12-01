import { articlePath, byLang, categories, divisions, type Article } from "./data";
import { href, type Lang } from "./i18n";

/** Compact story list passed to client widgets (assistant, e-paper, account, web stories). */
export function storyIndex(lang: Lang, limit = 400) {
  return byLang(lang)
    .slice(0, limit)
    .map((a: Article) => ({
      id: a.id,
      title: a.title,
      summary: a.summary,
      href: href(lang, articlePath(a)),
      section: a.section,
      sectionName: categories.find((c) => c.slug === a.section)?.name[lang] ?? a.section,
      district: a.district,
      tone: a.tone,
      published: a.published,
    }));
}

export const districtOptions = (lang: Lang) => divisions.flatMap((d) => d.districts.map((x) => ({ slug: x.slug, name: x.name[lang] }))).sort((a, b) => a.name.localeCompare(b.name, lang === "bn" ? "bn" : "en"));
export const sectionOptions = (lang: Lang) => categories.filter((c) => lang === "bn" || c.inEnglish).map((c) => ({ slug: c.slug, name: c.name[lang] }));
