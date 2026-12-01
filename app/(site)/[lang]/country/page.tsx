import Link from "next/link";
import { Listing } from "../listing";
import { SectionTitle } from "@/components/site/portal";
import { byLang, divisions } from "@/lib/data";
import { href, num, t, type Lang } from "@/lib/i18n";

export const metadata = { title: "সারাদেশ / Bangladesh" };

export default async function CountryPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  const d = t(lang);
  const all = byLang(lang);
  const items = all.filter((a) => a.section === "country" || (a.district && a.section !== "opinion"));
  return (
    <>
      <Listing lang={lang} title={d.country} area items={items} links={divisions.map((dv) => ({ label: dv.name[lang], href: `#${dv.slug}` })).concat([{ label: lang === "bn" ? "মানচিত্র" : "Map", href: href(lang, "/map") }])} />
      <section className="pb-6">
        <SectionTitle lang={lang} title={`${d.allDistricts}`} />
        <div className="grid gap-5 md:grid-cols-2">
          {divisions.map((dv) => (
            <section key={dv.slug} id={dv.slug} className="scroll-mt-20 rounded border border-slate-200 p-4">
              <h2 className="text-lg font-bold">
                {dv.name[lang]} <span className="text-sm font-normal text-slate-500">· {num(lang, dv.districts.length)} {d.districts}</span>
              </h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {dv.districts.map((ds) => {
                  const n = all.filter((a) => a.district === ds.slug).length;
                  return (
                    <li key={ds.slug}>
                      <Link href={href(lang, `/country/${ds.slug}`)} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm hover:border-slate-900 ${n ? "border-slate-400" : "border-slate-200 text-slate-500"}`}>
                        {ds.name[lang]}
                        {n > 0 && <span className="rounded-full bg-[#D40000] px-1.5 text-xs font-semibold text-white">{num(lang, n)}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </section>
    </>
  );
}
