import type { Metadata } from "next";
import { TopicPage } from "@/components/site/desk-widgets";
import type { Lang } from "@/lib/i18n";

export const metadata: Metadata = { title: "Topic" };

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  return <TopicPage lang={lang} />;
}
