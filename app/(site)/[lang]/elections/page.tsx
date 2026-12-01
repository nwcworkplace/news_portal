import type { Metadata } from "next";
import { AdBand, PageTitle } from "@/components/site/portal";
import { ElectionsPage } from "@/components/site/services-b";
import type { Lang } from "@/lib/i18n";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  return { title: lang === "bn" ? "নির্বাচন" : "Elections", description: lang === "bn" ? "আসনভিত্তিক প্রাথমিক ও চূড়ান্ত ফল, সূত্রসহ।" : "Preliminary and official results by constituency, with sources." };
}

export default async function Page({ params }: P) {
  const lang = (await params).lang as Lang;
  return (
    <div className="pb-8">
      <AdBand lang={lang} />
      <PageTitle lang={lang} title={lang === "bn" ? "নির্বাচন" : "Elections"} />
      <p className="-mt-3 mb-6 max-w-3xl text-slate-600">{lang === "bn" ? "আসনভিত্তিক প্রাথমিক ও চূড়ান্ত ফল, সূত্রসহ।" : "Preliminary and official results by constituency, with sources."}</p>
      <ElectionsPage lang={lang} />
    </div>
  );
}
