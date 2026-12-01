import type { Metadata } from "next";
import { AdBand, PageTitle } from "@/components/site/portal";
import { DirectoryPage } from "@/components/site/services-a";
import type { Lang } from "@/lib/i18n";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  return { title: lang === "bn" ? "ব্যবসা নির্দেশিকা" : "Business directory", description: lang === "bn" ? "যাচাই করা প্রতিষ্ঠানের তালিকা।" : "A directory of verified businesses." };
}

export default async function Page({ params }: P) {
  const lang = (await params).lang as Lang;
  return (
    <div className="pb-8">
      <AdBand lang={lang} />
      <PageTitle lang={lang} title={lang === "bn" ? "ব্যবসা নির্দেশিকা" : "Business directory"} />
      <p className="-mt-3 mb-6 max-w-3xl text-slate-600">{lang === "bn" ? "যাচাই করা প্রতিষ্ঠানের তালিকা।" : "A directory of verified businesses."}</p>
      <DirectoryPage lang={lang} />
    </div>
  );
}
