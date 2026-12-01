import { Listing } from "../listing";
import { byLang } from "@/lib/data";
import { t, type Lang } from "@/lib/i18n";

export default async function LatestPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  return <Listing lang={lang} title={t(lang).latest} items={byLang(lang)} />;
}
