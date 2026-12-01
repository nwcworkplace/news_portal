import Link from "next/link";
import { cx, headFont } from "@/components/site/ui";
import { byLang, divisions } from "@/lib/data";
import { href, num, t, type Lang } from "@/lib/i18n";

export default async function CountryPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  const d = t(lang);
  const items = byLang(lang);
  return (
    <div className="py-6">
      <h1 className={cx("border-b-4 border-brand pb-2 text-3xl font-bold", headFont(lang))}>{d.country}</h1>
      <p className="mt-3 text-muted">{d.allDistricts}</p>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {divisions.map((dv) => (
          <section key={dv.slug} id={dv.slug} className="scroll-mt-20 rounded border border-line p-4">
            <h2 className={cx("text-xl font-bold", headFont(lang))}>
              {dv.name[lang]} <span className="text-sm font-normal text-muted">· {num(lang, dv.districts.length)} {d.districts}</span>
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {dv.districts.map((ds) => {
                const n = items.filter((a) => a.district === ds.slug).length;
                return (
                  <li key={ds.slug}>
                    <Link href={href(lang, `/country/${ds.slug}`)} className={cx("inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm hover:border-ink", n ? "border-ink/40" : "border-line text-muted")}>
                      {ds.name[lang]}
                      {n > 0 && <span className="rounded-full bg-brand px-1.5 text-xs font-semibold text-white">{num(lang, n)}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
