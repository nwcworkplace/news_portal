import type { Metadata } from "next";
import { AdBand, PageTitle } from "@/components/site/portal";
import { GalleryPage } from "@/components/site/services-b";
import { storyIndex } from "@/lib/story-index";
import type { Lang } from "@/lib/i18n";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  return { title: lang === "bn" ? "ছবি" : "Photos", description: lang === "bn" ? "ট্রু নিউজের আলোকচিত্রীদের তোলা ছবির গল্প।" : "Photo stories from True News photographers." };
}

export default async function Page({ params }: P) {
  const lang = (await params).lang as Lang;
  return (
    <div className="pb-8">
      <AdBand lang={lang} />
      <PageTitle lang={lang} title={lang === "bn" ? "ছবি" : "Photos"} />
      <p className="-mt-3 mb-6 max-w-3xl text-slate-600">{lang === "bn" ? "ট্রু নিউজের আলোকচিত্রীদের তোলা ছবির গল্প।" : "Photo stories from True News photographers."}</p>
      <GalleryPage lang={lang} stories={storyIndex(lang, 40)} />
    </div>
  );
}
