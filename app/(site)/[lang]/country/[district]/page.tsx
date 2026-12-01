import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Listing } from "../../listing";
import { FollowButton } from "@/components/site/widgets";
import { allDistricts, byLang, findDistrict } from "@/lib/data";
import { href, t, type Lang } from "@/lib/i18n";

type P = { params: Promise<{ lang: string; district: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return allDistricts.map((d) => ({ district: d.slug }));
}
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, district } = await params;
  const d = findDistrict(district);
  return d ? { title: d.name[lang as Lang] } : {};
}

export default async function DistrictPage({ params }: P) {
  const { lang: l, district } = await params;
  const lang = l as Lang;
  const d = findDistrict(district);
  if (!d) notFound();
  const intro = lang === "bn"
    ? `${d.division.name.bn} বিভাগ · জেলা প্রতিনিধির পাঠানো খবর। জেলাটি অনুসরণ করলে এর খবর আপনার ফিড ও নোটিফিকেশনে আসবে।`
    : `${d.division.name.en} Division · reports from our district correspondent. Follow the district to get its stories in your feed and alerts.`;
  return (
    <Listing lang={lang} title={d.name[lang]} intro={intro} area items={byLang(lang).filter((a) => a.district === d.slug)} links={d.division.districts.map((x) => ({ label: x.name[lang], href: href(lang, `/country/${x.slug}`) }))}>
      <div className="mb-5 flex flex-wrap items-center gap-3 text-sm">
        <Link href={href(lang, `/country#${d.division.slug}`)} className="text-[#B00000] hover:underline">← {t(lang).country} · {d.division.name[lang]}</Link>
        <FollowButton lang={lang} value={`district:${d.slug}`} label={d.name[lang]} />
      </div>
    </Listing>
  );
}
