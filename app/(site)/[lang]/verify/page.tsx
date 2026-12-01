import type { Metadata } from "next";
import { AdBand, PageTitle } from "@/components/site/portal";
import { VerifyPage } from "@/components/site/services-b";
import type { Lang } from "@/lib/i18n";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  return { title: lang === "bn" ? "প্রেস কার্ড যাচাই" : "Verify a press card", description: lang === "bn" ? "কেউ ট্রু নিউজের সাংবাদিক পরিচয় দিলে কার্ড নম্বর দিয়ে যাচাই করুন।" : "If someone says they work for True News, check their card number here." };
}

export default async function Page({ params }: P) {
  const lang = (await params).lang as Lang;
  return (
    <div className="pb-8">
      <AdBand lang={lang} />
      <PageTitle lang={lang} title={lang === "bn" ? "প্রেস কার্ড যাচাই" : "Verify a press card"} />
      <p className="-mt-3 mb-6 max-w-3xl text-slate-600">{lang === "bn" ? "কেউ ট্রু নিউজের সাংবাদিক পরিচয় দিলে কার্ড নম্বর দিয়ে যাচাই করুন।" : "If someone says they work for True News, check their card number here."}</p>
      <VerifyPage lang={lang} />
    </div>
  );
}
