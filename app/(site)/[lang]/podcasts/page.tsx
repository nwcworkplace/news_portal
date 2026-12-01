import type { Metadata } from "next";
import { AdBand, PageTitle } from "@/components/site/portal";
import { PodcastsPage } from "@/components/site/services-b";
import type { Lang } from "@/lib/i18n";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  return { title: lang === "bn" ? "পডকাস্ট" : "Podcasts", description: lang === "bn" ? "ট্রু নিউজ স্টুডিওর পডকাস্ট ও অডিও ব্রিফিং।" : "Podcasts and audio briefings from the True News studio." };
}

export default async function Page({ params }: P) {
  const lang = (await params).lang as Lang;
  return (
    <div className="pb-8">
      <AdBand lang={lang} />
      <PageTitle lang={lang} title={lang === "bn" ? "পডকাস্ট" : "Podcasts"} />
      <p className="-mt-3 mb-6 max-w-3xl text-slate-600">{lang === "bn" ? "ট্রু নিউজ স্টুডিওর পডকাস্ট ও অডিও ব্রিফিং।" : "Podcasts and audio briefings from the True News studio."}</p>
      <PodcastsPage lang={lang} />
    </div>
  );
}
