import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Listing } from "../../listing";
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
    ? `${d.division.name.bn} বিভাগ · জেলা প্রতিনিধির পাঠানো খবর। এই জেলার খবরের নোটিফিকেশন পেতে পুশ টপিক (পরবর্তী ধাপ) আসছে।`
    : `${d.division.name.en} Division · reports from our district correspondent. District push alerts arrive in the next phase.`;
  return (
    <Listing lang={lang} title={d.name[lang]} intro={intro} items={byLang(lang).filter((a) => a.district === d.slug)}>
      <p className="mt-2 text-sm"><Link href={href(lang, `/country#${d.division.slug}`)} className="text-brand-ink hover:underline">← {t(lang).country}</Link></p>
    </Listing>
  );
}
