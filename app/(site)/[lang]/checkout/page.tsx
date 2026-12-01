import type { Metadata } from "next";
import { AdBand, PageTitle } from "@/components/site/portal";
import { CheckoutPage } from "@/components/site/services-a";
import type { Lang } from "@/lib/i18n";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  return { title: lang === "bn" ? "পেমেন্ট" : "Checkout", description: lang === "bn" ? "বিকাশ, নগদ, রকেট, কার্ড বা ব্যাংকে নিরাপদে পরিশোধ করুন।" : "Pay securely by bKash, Nagad, Rocket, card or bank.", robots: { index: false } };
}

export default async function Page({ params }: P) {
  const lang = (await params).lang as Lang;
  return (
    <div className="pb-8">
      <AdBand lang={lang} />
      <PageTitle lang={lang} title={lang === "bn" ? "পেমেন্ট" : "Checkout"} />
      <p className="-mt-3 mb-6 max-w-3xl text-slate-600">{lang === "bn" ? "বিকাশ, নগদ, রকেট, কার্ড বা ব্যাংকে নিরাপদে পরিশোধ করুন।" : "Pay securely by bKash, Nagad, Rocket, card or bank."}</p>
      <CheckoutPage lang={lang} />
    </div>
  );
}
