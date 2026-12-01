import { notFound } from "next/navigation";
import { Listing } from "../../listing";
import { authors, byLang, findAuthor } from "@/lib/data";
import type { Lang } from "@/lib/i18n";

type P = { params: Promise<{ lang: string; slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return authors.map((a) => ({ slug: a.slug }));
}

export default async function AuthorPage({ params }: P) {
  const { lang: l, slug } = await params;
  const lang = l as Lang;
  const au = findAuthor(slug);
  if (!au) notFound();
  return <Listing lang={lang} title={au.name[lang]} intro={`${au.role[lang]}. ${au.bio[lang]}`} items={byLang(lang).filter((a) => a.author === slug)} />;
}
