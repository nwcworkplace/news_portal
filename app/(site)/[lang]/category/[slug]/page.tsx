import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Listing } from "../../listing";
import { byLang, categories } from "@/lib/data";
import { href, type Lang } from "@/lib/i18n";

type P = { params: Promise<{ lang: string; slug: string }> };

export const dynamicParams = false;
export function generateStaticParams({ params }: { params: { lang: string } }) {
  return categories.filter((c) => params.lang === "bn" || c.inEnglish).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, slug } = await params;
  const c = categories.find((x) => x.slug === slug);
  return c ? { title: c.name[lang as Lang], alternates: { canonical: href(lang as Lang, `/category/${slug}`) } } : {};
}

export default async function CategoryPage({ params }: P) {
  const { lang: l, slug } = await params;
  const lang = l as Lang;
  if (slug === "fact-check") permanentRedirect(href(lang, "/fact-check"));
  if (slug === "country") permanentRedirect(href(lang, "/country"));
  const c = categories.find((x) => x.slug === slug);
  if (!c) notFound();
  return <Listing lang={lang} title={c.name[lang]} items={byLang(lang).filter((a) => a.section === slug)} />;
}
