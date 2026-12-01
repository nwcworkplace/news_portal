import type { Metadata } from "next";
import { AdBand, PageTitle } from "@/components/site/portal";
import { SportsPage } from "@/components/site/services-b";
import type { Lang } from "@/lib/i18n";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  return { title: lang === "bn" ? "লাইভ স্কোর" : "Live scores", description: lang === "bn" ? "ক্রিকেট ও ফুটবলের লাইভ স্কোর, সূচি ও ফল।" : "Live cricket and football scores, fixtures and results." };
}

export default async function Page({ params }: P) {
  const lang = (await params).lang as Lang;
  return (
    <div className="pb-8">
      <AdBand lang={lang} />
      <PageTitle lang={lang} title={lang === "bn" ? "লাইভ স্কোর" : "Live scores"} />
      <p className="-mt-3 mb-6 max-w-3xl text-slate-600">{lang === "bn" ? "ক্রিকেট ও ফুটবলের লাইভ স্কোর, সূচি ও ফল।" : "Live cricket and football scores, fixtures and results."}</p>
      <SportsPage lang={lang} />
    </div>
  );
}
