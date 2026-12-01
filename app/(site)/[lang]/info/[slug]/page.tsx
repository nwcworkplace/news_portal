import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cx, headFont } from "@/components/site/ui";
import { findInfoPage, infoPages } from "@/lib/pages";
import type { Lang } from "@/lib/i18n";

type P = { params: Promise<{ lang: string; slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return infoPages.map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, slug } = await params;
  const p = findInfoPage(slug);
  return p ? { title: p.title[lang as Lang] } : {};
}

export default async function InfoPage({ params }: P) {
  const { lang: l, slug } = await params;
  const lang = l as Lang;
  const p = findInfoPage(slug);
  if (!p) notFound();
  return (
    <div className="mx-auto max-w-3xl py-8">
      <h1 className={cx("border-b border-slate-200 pb-3 text-[2rem] font-bold text-[#D40000]", headFont(lang))}>{p.title[lang]}</h1>
      <p className="mt-4 text-lg">{p.intro[lang]}</p>
      <ul className="mt-4 list-disc space-y-2 pl-6">{p.points[lang].map((x) => <li key={x}>{x}</li>)}</ul>
      <p className="mt-8 rounded bg-wash p-3 text-sm text-muted">
        {lang === "bn" ? "টেমপ্লেট লেখা। প্রকাশের আগে আইনজীবীর অনুমোদিত নীতিমালা দিয়ে প্রতিস্থাপন করুন।" : "Template text. Replace with counsel-approved policy text before launch."}
      </p>
    </div>
  );
}
