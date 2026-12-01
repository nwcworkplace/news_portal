import type { Metadata } from "next";
import { AdBand, PageTitle } from "@/components/site/portal";
import { SupportPage } from "@/components/site/services-b";
import type { Lang } from "@/lib/i18n";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  return { title: lang === "bn" ? "সহায়তা কেন্দ্র" : "Help centre", description: lang === "bn" ? "সদস্যপদ, পেমেন্ট, বিজ্ঞাপন, সংশোধন ও অ্যাপ নিয়ে সাহায্য।" : "Help with membership, payments, advertising, corrections and the app." };
}

export default async function Page({ params }: P) {
  const lang = (await params).lang as Lang;
  return (
    <div className="pb-8">
      <AdBand lang={lang} />
      <PageTitle lang={lang} title={lang === "bn" ? "সহায়তা কেন্দ্র" : "Help centre"} />
      <p className="-mt-3 mb-6 max-w-3xl text-slate-600">{lang === "bn" ? "সদস্যপদ, পেমেন্ট, বিজ্ঞাপন, সংশোধন ও অ্যাপ নিয়ে সাহায্য।" : "Help with membership, payments, advertising, corrections and the app."}</p>
      <SupportPage lang={lang} />
    </div>
  );
}
