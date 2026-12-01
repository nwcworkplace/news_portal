import type { Metadata } from "next";
import { AdBand, PageTitle } from "@/components/site/portal";
import { AccountPage } from "@/components/site/services-a";
import { districtOptions, sectionOptions, storyIndex } from "@/lib/story-index";
import type { Lang } from "@/lib/i18n";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  return { title: lang === "bn" ? "আমার অ্যাকাউন্ট" : "My account", description: lang === "bn" ? "লগইন করে খবর সংরক্ষণ, জেলা অনুসরণ, নিউজলেটার ও সদস্যপদ পরিচালনা করুন।" : "Log in to save stories, follow districts and manage newsletters and membership.", robots: { index: false } };
}

export default async function Page({ params }: P) {
  const lang = (await params).lang as Lang;
  return (
    <div className="pb-8">
      <AdBand lang={lang} />
      <PageTitle lang={lang} title={lang === "bn" ? "আমার অ্যাকাউন্ট" : "My account"} />
      <p className="-mt-3 mb-6 max-w-3xl text-slate-600">{lang === "bn" ? "লগইন করে খবর সংরক্ষণ, জেলা অনুসরণ, নিউজলেটার ও সদস্যপদ পরিচালনা করুন।" : "Log in to save stories, follow districts and manage newsletters and membership."}</p>
      <AccountPage lang={lang} stories={storyIndex(lang)} districts={districtOptions(lang)} sections={sectionOptions(lang)} />
    </div>
  );
}
