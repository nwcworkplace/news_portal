import { notFound } from "next/navigation";
import { cx, headFont, PhaseNote } from "@/components/site/ui";
import { episodes, shows } from "@/lib/data";
import { fmtDateTime, num, type Lang } from "@/lib/i18n";

export const dynamicParams = false;
export function generateStaticParams() {
  return shows.map((s) => ({ show: s.slug }));
}

export default async function ShowPage({ params }: { params: Promise<{ lang: string; show: string }> }) {
  const { lang: l, show } = await params;
  const lang = l as Lang;
  const s = shows.find((x) => x.slug === show);
  if (!s) notFound();
  return (
    <div className="py-6">
      <div className="aspect-[21/7] rounded-lg" style={{ background: `linear-gradient(135deg, ${s.tone[0]}, ${s.tone[1]})` }} />
      <h1 className={cx("mt-4 text-3xl font-bold", headFont(lang))}>{s.name[lang]}</h1>
      <p className="text-muted">{s.format[lang]} · {s.schedule[lang]}</p>
      {s.slug === "podcast" && <PhaseNote phase="P2">Podcast audio RSS for Apple Podcasts and Spotify (MED-04).</PhaseNote>}
      <ol className="mt-6 divide-y divide-line rounded border border-line">
        {episodes.filter((e) => e.show === s.slug).map((e) => (
          <li key={e.title.en} className="grid grid-cols-[8rem_1fr] gap-4 p-4">
            <div className="aspect-video rounded" style={{ background: `linear-gradient(135deg, ${s.tone[1]}, ${s.tone[0]})` }} />
            <div><h2 className={cx("font-semibold", headFont(lang))}>{e.title[lang]}</h2><p className="text-sm text-muted">{fmtDateTime(lang, e.date)} · {num(lang, e.minutes)} {lang === "bn" ? "মিনিট" : "min"}</p></div>
          </li>
        ))}
      </ol>
    </div>
  );
}
