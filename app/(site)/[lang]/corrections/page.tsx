import Link from "next/link";
import { cx, headFont } from "@/components/site/ui";
import { articlePath, byLang } from "@/lib/data";
import { fmtDateTime, href, t, type Lang } from "@/lib/i18n";

export default async function CorrectionsPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  const items = byLang(lang).filter((a) => a.correction);
  return (
    <div className="mx-auto max-w-3xl py-6">
      <h1 className={cx("border-b border-slate-200 pb-3 text-[2rem] font-bold text-[#D40000]", headFont(lang))}>{t(lang).corrections}</h1>
      <p className="mt-3 text-muted">{lang === "bn" ? "আমাদের প্রকাশিত সব সংশোধনী ও প্রত্যাহারের তালিকা।" : "Every correction and retraction we have published."}</p>
      <ul className="mt-6 divide-y divide-line">
        {items.map((a) => (
          <li key={a.id} className="py-4">
            <p className="text-sm text-muted">{fmtDateTime(lang, a.correction!.date)}</p>
            <Link href={href(lang, articlePath(a))} className="font-semibold hover:text-brand-ink">{a.title}</Link>
            <p className="mt-1">{a.correction!.text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
