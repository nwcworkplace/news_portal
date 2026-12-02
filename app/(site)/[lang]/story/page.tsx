import type { Metadata } from "next";
import { NewsroomStory } from "@/components/site/newsroom-story";
import type { Lang } from "@/lib/i18n";

export const metadata: Metadata = { title: "Story", robots: { index: false, follow: true } };

export default async function StoryPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  return <NewsroomStory lang={lang} />;
}
