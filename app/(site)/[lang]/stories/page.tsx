import type { Metadata } from "next";
import { AdBand, PageTitle } from "@/components/site/portal";
import { StoriesPage } from "@/components/site/services-b";
import { storyIndex } from "@/lib/story-index";
import type { Lang } from "@/lib/i18n";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  return { title: lang === "bn" ? "ওয়েব স্টোরি" : "Web stories", description: lang === "bn" ? "মোবাইলে ট্যাপ করে দেখার মতো ছোট ছবি-গল্প।" : "Short, tappable visual stories for mobile." };
}

export default async function Page({ params }: P) {
  const lang = (await params).lang as Lang;
  return (
    <div className="pb-8">
      <AdBand lang={lang} />
      <PageTitle lang={lang} title={lang === "bn" ? "ওয়েব স্টোরি" : "Web stories"} />
      <p className="-mt-3 mb-6 max-w-3xl text-slate-600">{lang === "bn" ? "মোবাইলে ট্যাপ করে দেখার মতো ছোট ছবি-গল্প।" : "Short, tappable visual stories for mobile."}</p>
      <StoriesPage lang={lang} stories={storyIndex(lang, 40)} />
    </div>
  );
}
