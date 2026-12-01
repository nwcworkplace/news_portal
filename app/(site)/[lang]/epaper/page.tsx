import type { Metadata } from "next";
import { AdBand, PageTitle } from "@/components/site/portal";
import { EpaperPage } from "@/components/site/services-b";
import { storyIndex } from "@/lib/story-index";
import type { Lang } from "@/lib/i18n";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  return { title: lang === "bn" ? "ই-পেপার" : "E-paper", description: lang === "bn" ? "ছাপা সংস্করণের ডিজিটাল রূপ: পাতা উল্টে পড়ুন, বড় করে দেখুন, পিডিএফ নামান।" : "The print edition online: flip pages, zoom in and download the PDF." };
}

export default async function Page({ params }: P) {
  const lang = (await params).lang as Lang;
  return (
    <div className="pb-8">
      <AdBand lang={lang} />
      <PageTitle lang={lang} title={lang === "bn" ? "ই-পেপার" : "E-paper"} />
      <p className="-mt-3 mb-6 max-w-3xl text-slate-600">{lang === "bn" ? "ছাপা সংস্করণের ডিজিটাল রূপ: পাতা উল্টে পড়ুন, বড় করে দেখুন, পিডিএফ নামান।" : "The print edition online: flip pages, zoom in and download the PDF."}</p>
      <EpaperPage lang={lang} stories={storyIndex(lang, 80)} />
    </div>
  );
}
