import type { Metadata } from "next";
import { AdBand, PageTitle } from "@/components/site/portal";
import { JobsPage } from "@/components/site/services-a";
import type { Lang } from "@/lib/i18n";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  return { title: lang === "bn" ? "চাকরি" : "Jobs", description: lang === "bn" ? "যাচাই করা চাকরির বিজ্ঞাপন। আবেদন সরাসরি নিয়োগকর্তার কাছে যায়।" : "Verified job listings. Applications go straight to the employer." };
}

export default async function Page({ params }: P) {
  const lang = (await params).lang as Lang;
  return (
    <div className="pb-8">
      <AdBand lang={lang} />
      <PageTitle lang={lang} title={lang === "bn" ? "চাকরি" : "Jobs"} />
      <p className="-mt-3 mb-6 max-w-3xl text-slate-600">{lang === "bn" ? "যাচাই করা চাকরির বিজ্ঞাপন। আবেদন সরাসরি নিয়োগকর্তার কাছে যায়।" : "Verified job listings. Applications go straight to the employer."}</p>
      <JobsPage lang={lang} />
    </div>
  );
}
