import { StoryCard, cx, headFont, PhaseNote } from "@/components/site/ui";
import { byLang } from "@/lib/data";
import { fmtDate, t, type Lang } from "@/lib/i18n";

export default async function ArchivePage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  const groups = new Map<string, ReturnType<typeof byLang>>();
  for (const a of byLang(lang)) {
    const key = a.published.slice(0, 10);
    groups.set(key, [...(groups.get(key) ?? []), a]);
  }
  return (
    <div className="mx-auto max-w-4xl py-6">
      <h1 className={cx("border-b border-slate-200 pb-3 text-[2rem] font-bold text-[#D40000]", headFont(lang))}>{t(lang).archive}</h1>
      <PhaseNote phase="P2">Date-wise archive with calendar navigation (WEB-12).</PhaseNote>
      {[...groups.entries()].map(([day, items]) => (
        <section key={day} className="mt-6">
          <h2 className={cx("text-lg font-bold", headFont(lang))}>{fmtDate(lang, `${day}T12:00:00+06:00`)}</h2>
          {items.map((a) => <StoryCard key={a.id} a={a} variant="compact" />)}
        </section>
      ))}
    </div>
  );
}
