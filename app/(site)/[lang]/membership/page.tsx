import type { Metadata } from "next";
import { AdBand, PageTitle } from "@/components/site/portal";
import { MembershipPage } from "@/components/site/services-a";
import type { Lang } from "@/lib/i18n";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  return { title: lang === "bn" ? "সদস্য হোন" : "Become a member", description: lang === "bn" ? "স্বাধীন, যাচাই করা সাংবাদিকতায় সহায়তা করুন। সদস্যরা বিজ্ঞাপন ছাড়া সীমাহীন প্রিমিয়াম খবর ও ই-পেপার পান।" : "Support independent, verified journalism. Members get unlimited premium stories and the e-paper, ad-free." };
}

export default async function Page({ params }: P) {
  const lang = (await params).lang as Lang;
  return (
    <div className="pb-8">
      <AdBand lang={lang} />
      <PageTitle lang={lang} title={lang === "bn" ? "সদস্য হোন" : "Become a member"} />
      <p className="-mt-3 mb-6 max-w-3xl text-slate-600">{lang === "bn" ? "স্বাধীন, যাচাই করা সাংবাদিকতায় সহায়তা করুন। সদস্যরা বিজ্ঞাপন ছাড়া সীমাহীন প্রিমিয়াম খবর ও ই-পেপার পান।" : "Support independent, verified journalism. Members get unlimited premium stories and the e-paper, ad-free."}</p>
      <MembershipPage lang={lang} />
    </div>
  );
}
