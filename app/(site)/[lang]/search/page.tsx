import { SearchClient } from "@/components/site/client";
import { cx, headFont } from "@/components/site/ui";
import { allDistricts, articlePath, byLang, categories, findAuthor, findDistrict } from "@/lib/data";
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
  // Romanised → Bangla aliases for phonetic search (districts, sections and common words).
  const aliases: Record<string, string> = {};
  if (lang === "bn") {
    allDistricts.forEach((d) => (aliases[d.slug.replace(/-/g, "")] = d.name.bn, aliases[d.name.en.toLowerCase()] = d.name.bn));
    categories.forEach((c) => (aliases[c.name.en.toLowerCase()] = c.name.bn));
    Object.assign(aliases, { khela: "খেলা", rajniti: "রাজনীতি", orthoniti: "অর্থনীতি", nirbachon: "নির্বাচন", shikkha: "শিক্ষা", cyclone: "ঘূর্ণিঝড়", ghurnijhor: "ঘূর্ণিঝড়", cricket: "ক্রিকেট", football: "ফুটবল", dollar: "ডলার", bazar: "বাজার", shit: "শীত", sheet: "শীত", chakri: "চাকরি", bhorti: "ভর্তি", porikkha: "পরীক্ষা", nodi: "নদী", bonna: "বন্যা", sorkar: "সরকার" });
  }
  return (
    <div className="mx-auto max-w-3xl py-8">
      <h1 className={cx("mb-4 text-[2rem] font-bold text-[#D40000]", headFont(lang))}>{t(lang).search}</h1>
      {lang === "bn" && <p className="-mt-2 mb-3 text-sm text-slate-500">ইংরেজি অক্ষরেও খুঁজতে পারেন, যেমন: dhaka, nirbachon, khela</p>}
      <SearchClient lang={lang} items={items} initial={q} aliases={aliases} />
    </div>
  );
}
