import type { Metadata } from "next";
import { AdBand, PageTitle } from "@/components/site/portal";
import { MarketsPage } from "@/components/site/services-b";
import type { Lang } from "@/lib/i18n";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  return { title: lang === "bn" ? "বাজারদর" : "Market rates", description: lang === "bn" ? "মুদ্রা বিনিময় হার, সোনা, জ্বালানি ও শেয়ারবাজার, সূত্র ও সময়সহ।" : "Exchange rates, gold, fuel and stocks, with source and time." };
}

export default async function Page({ params }: P) {
  const lang = (await params).lang as Lang;
  return (
    <div className="pb-8">
      <AdBand lang={lang} />
      <PageTitle lang={lang} title={lang === "bn" ? "বাজারদর" : "Market rates"} />
      <p className="-mt-3 mb-6 max-w-3xl text-slate-600">{lang === "bn" ? "মুদ্রা বিনিময় হার, সোনা, জ্বালানি ও শেয়ারবাজার, সূত্র ও সময়সহ।" : "Exchange rates, gold, fuel and stocks, with source and time."}</p>
      <MarketsPage lang={lang} />
    </div>
  );
}
