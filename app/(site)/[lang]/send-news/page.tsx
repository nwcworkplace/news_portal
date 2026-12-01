import { SendNewsForm } from "@/components/site/client";
import { cx, headFont } from "@/components/site/ui";
import { allDistricts } from "@/lib/data";
import { t, type Lang } from "@/lib/i18n";

export default async function SendNewsPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  return (
    <div className="mx-auto max-w-2xl py-8">
      <h1 className={cx("text-3xl font-bold", headFont(lang))}>{t(lang).sendNews}</h1>
      <p className="mb-6 mt-2 text-muted">{lang === "bn" ? "আপনার এলাকার খবর, ছবি বা ভাইরাল দাবি আমাদের পাঠান। প্রকাশের আগে আমরা যাচাই করি।" : "Send us news, photos or viral claims from your area. We verify everything before publishing."}</p>
      <SendNewsForm lang={lang} districts={allDistricts.map((d) => ({ slug: d.slug, name: d.name[lang] }))} />
    </div>
  );
}
