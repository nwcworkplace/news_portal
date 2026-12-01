import type { Metadata } from "next";
import { AdBand, L, ListItem, PageTitle, SectionTitle, Tile } from "@/components/site/portal";
import { ResultChecker } from "@/components/site/services-b";
import { byLang } from "@/lib/data";
import { href, num, type Lang } from "@/lib/i18n";

type P = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  return { title: lang === "bn" ? "শিক্ষা ও ফল" : "Education & results" };
}

const CALENDAR: [string, string, string][] = [
  ["2026-12-10", "বিশ্ববিদ্যালয় ভর্তি আবেদন শুরু (নমুনা)", "University admission applications open (sample)"],
  ["2026-12-31", "নতুন শিক্ষাবর্ষের বই বিতরণ", "New-year textbooks handed out"],
  ["2027-01-15", "মেডিকেল ভর্তি পরীক্ষা (নমুনা)", "Medical admission test (sample)"],
  ["2027-02-01", "এসএসসি পরীক্ষা শুরু (নমুনা)", "SSC exams begin (sample)"],
];

export default async function EducationPage({ params }: P) {
  const lang = (await params).lang as Lang;
  const items = byLang(lang).filter((a) => a.section === "education");
  return (
    <div className="pb-8">
      <AdBand lang={lang} />
      <PageTitle lang={lang} title={L(lang, "শিক্ষা ও ফল", "Education & results")} links={[{ label: L(lang, "শিক্ষার খবর", "Education news"), href: href(lang, "/category/education") }]} />
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0">
          {items[0] && <Tile a={items[0]} size="lg" />}
          <div className="mt-4">{items.slice(1, 9).map((a) => <ListItem key={a.id} a={a} />)}</div>
        </div>
        <aside className="grid content-start gap-5">
          <ResultChecker lang={lang} />
          <section className="rounded border border-slate-200 p-4">
            <SectionTitle lang={lang} title={L(lang, "ভর্তি ও পরীক্ষার ক্যালেন্ডার", "Admissions & exam calendar")} />
            <ul className="divide-y divide-slate-100 text-sm">
              {CALENDAR.map(([d, b, e]) => <li key={d} className="flex gap-3 py-2"><span className="w-24 shrink-0 font-semibold text-[#D40000]">{num(lang, d)}</span><span>{L(lang, b, e)}</span></li>)}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
