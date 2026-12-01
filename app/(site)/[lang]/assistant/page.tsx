import type { Metadata } from "next";
import { AdBand, PageTitle } from "@/components/site/portal";
import { AssistantPage } from "@/components/site/services-b";
import { storyIndex } from "@/lib/story-index";
import type { Lang } from "@/lib/i18n";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  return { title: lang === "bn" ? "এআই নিউজ সহকারী" : "AI news assistant", description: lang === "bn" ? "ট্রু নিউজে প্রকাশিত খবর থেকে প্রশ্নের উত্তর, সূত্রসহ।" : "Answers from stories True News has published, with sources." };
}

export default async function Page({ params }: P) {
  const lang = (await params).lang as Lang;
  return (
    <div className="pb-8">
      <AdBand lang={lang} />
      <PageTitle lang={lang} title={lang === "bn" ? "এআই নিউজ সহকারী" : "AI news assistant"} />
      <p className="-mt-3 mb-6 max-w-3xl text-slate-600">{lang === "bn" ? "ট্রু নিউজে প্রকাশিত খবর থেকে প্রশ্নের উত্তর, সূত্রসহ।" : "Answers from stories True News has published, with sources."}</p>
      <AssistantPage lang={lang} stories={storyIndex(lang)} />
    </div>
  );
}
