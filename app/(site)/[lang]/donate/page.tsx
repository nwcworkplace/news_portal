import type { Metadata } from "next";
import { AdBand, PageTitle } from "@/components/site/portal";
import { DonatePage } from "@/components/site/services-a";
import type { Lang } from "@/lib/i18n";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  return { title: lang === "bn" ? "ট্রু নিউজকে সহায়তা করুন" : "Support True News", description: lang === "bn" ? "আপনার অনুদান মাঠের সাংবাদিকতা ও ফ্যাক্ট চেক চালিয়ে যেতে সাহায্য করে।" : "Your donation keeps field reporting and fact-checking going." };
}

export default async function Page({ params }: P) {
  const lang = (await params).lang as Lang;
  return (
    <div className="pb-8">
      <AdBand lang={lang} />
      <PageTitle lang={lang} title={lang === "bn" ? "ট্রু নিউজকে সহায়তা করুন" : "Support True News"} />
      <p className="-mt-3 mb-6 max-w-3xl text-slate-600">{lang === "bn" ? "আপনার অনুদান মাঠের সাংবাদিকতা ও ফ্যাক্ট চেক চালিয়ে যেতে সাহায্য করে।" : "Your donation keeps field reporting and fact-checking going."}</p>
      <DonatePage lang={lang} />
    </div>
  );
}
