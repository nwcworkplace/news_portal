import type { Metadata } from "next";
import { AdBand, PageTitle } from "@/components/site/portal";
import { ClassifiedsPage } from "@/components/site/services-a";
import type { Lang } from "@/lib/i18n";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  return { title: lang === "bn" ? "শ্রেণিবদ্ধ বিজ্ঞাপন" : "Classifieds", description: lang === "bn" ? "বাসা ভাড়া, জমি, গাড়ি, সেবা ও গণবিজ্ঞপ্তি। সব বিজ্ঞাপন প্রকাশের আগে যাচাই করা হয়।" : "Rentals, property, vehicles, services and public notices, all reviewed before publishing." };
}

export default async function Page({ params }: P) {
  const lang = (await params).lang as Lang;
  return (
    <div className="pb-8">
      <AdBand lang={lang} />
      <PageTitle lang={lang} title={lang === "bn" ? "শ্রেণিবদ্ধ বিজ্ঞাপন" : "Classifieds"} />
      <p className="-mt-3 mb-6 max-w-3xl text-slate-600">{lang === "bn" ? "বাসা ভাড়া, জমি, গাড়ি, সেবা ও গণবিজ্ঞপ্তি। সব বিজ্ঞাপন প্রকাশের আগে যাচাই করা হয়।" : "Rentals, property, vehicles, services and public notices, all reviewed before publishing."}</p>
      <ClassifiedsPage lang={lang} />
    </div>
  );
}
