import Link from "next/link";
import { ComplaintForm } from "@/components/site/client";
import { cx, headFont } from "@/components/site/ui";
import { href, t, type Lang } from "@/lib/i18n";

export default async function ComplaintsPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  return (
    <div className="mx-auto max-w-2xl py-8">
      <h1 className={cx("text-3xl font-bold", headFont(lang))}>{t(lang).complaints}</h1>
      <p className="mb-6 mt-2 text-muted">
        {lang === "bn" ? "ভুল তথ্য, জবাব দেওয়ার অধিকার, কপিরাইট বা গোপনীয়তা নিয়ে অভিযোগ জানান। প্রতিটি অভিযোগ একটি রেফারেন্স নম্বর পায়। " : "Report factual errors, right-of-reply requests, copyright or privacy concerns. Every complaint gets a reference number. "}
        <Link href={href(lang, "/info/corrections-policy")} className="text-brand-ink hover:underline">{t(lang).corrections}</Link>
      </p>
      <ComplaintForm lang={lang} />
    </div>
  );
}
