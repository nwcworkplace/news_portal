import type { Metadata } from "next";
import { AdBand, L, PageTitle } from "@/components/site/portal";
import { NewsMap } from "@/components/site/services-b";
import { articlePath, byLang, divisions } from "@/lib/data";
import { href, type Lang } from "@/lib/i18n";

type P = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  return { title: lang === "bn" ? "মানচিত্রে খবর" : "News map" };
}

// Rough tile positions (column, row) so the grid reads like the map of Bangladesh.
const POS: Record<string, [number, number]> = { rangpur: [1, 1], mymensingh: [3, 1], rajshahi: [1, 2], sylhet: [4, 2], dhaka: [2, 3], khulna: [1, 4], barishal: [2, 5], chattogram: [3, 4] };

export default async function MapPage({ params }: P) {
  const lang = (await params).lang as Lang;
  const all = byLang(lang);
  const data = divisions.map((dv) => {
    const slugs = new Set(dv.districts.map((d) => d.slug));
    const stories = all.filter((a) => a.district && slugs.has(a.district));
    return {
      slug: dv.slug,
      name: dv.name[lang],
      count: stories.length,
      col: POS[dv.slug][0],
      row: POS[dv.slug][1],
      districts: dv.districts.map((d) => ({ slug: d.slug, name: d.name[lang], count: all.filter((a) => a.district === d.slug).length })),
      latest: stories.slice(0, 6).map((a) => ({ title: a.title, href: href(lang, articlePath(a)) })),
    };
  });
  return (
    <div className="pb-8">
      <AdBand lang={lang} />
      <PageTitle lang={lang} title={L(lang, "মানচিত্রে খবর", "News map")} />
      <p className="-mt-3 mb-6 text-slate-600">{L(lang, "বিভাগে ট্যাপ করে সেখানকার জেলা ও সর্বশেষ খবর দেখুন। রঙ যত গাঢ়, খবর তত বেশি।", "Tap a division to see its districts and latest stories. Darker means more stories.")}</p>
      <NewsMap lang={lang} divisions={data} />
    </div>
  );
}
