import Link from "next/link";
import { StoryCard, cx, headFont } from "@/components/site/ui";
import { byLang, episodes, shows } from "@/lib/data";
import { fmtDateTime, href, num, t, type Lang } from "@/lib/i18n";

export default async function TvHub({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  const d = t(lang);
  const videos = byLang(lang).filter((a) => a.type === "video");
  return (
    <div className="py-6">
      <h1 className={cx("border-b-4 border-brand pb-2 text-3xl font-bold", headFont(lang))}>{d.tv}</h1>
      <p className="mt-3 max-w-2xl text-muted">
        {lang === "bn" ? "আমাদের ৩-ইন-১ স্টুডিও থেকে সংবাদ বুলেটিন, পডকাস্ট ও টক শো। ভিডিও ইউটিউবে, প্লেয়ার লোড হয় ট্যাপ করলে।" : "News bulletins, podcasts and talk shows from our 3-in-1 studio. Videos are hosted on YouTube and the player loads only when tapped."}
      </p>
      <div className="mt-6 grid gap-6 md:grid-cols-3">
        {shows.map((s) => (
          <section key={s.slug} className="rounded-lg border border-line p-4">
            <div className="aspect-video rounded" style={{ background: `linear-gradient(135deg, ${s.tone[0]}, ${s.tone[1]})` }} />
            <h2 className={cx("mt-3 text-xl font-bold", headFont(lang))}><Link href={href(lang, `/tv/${s.slug}`)} className="hover:text-brand-ink">{s.name[lang]}</Link></h2>
            <p className="text-sm text-muted">{s.format[lang]} · {s.schedule[lang]}</p>
            <ul className="mt-3 divide-y divide-line text-sm">
              {episodes.filter((e) => e.show === s.slug).map((e) => (
                <li key={e.title.en} className="py-2"><span className="font-medium">{e.title[lang]}</span><br /><span className="text-muted">{fmtDateTime(lang, e.date)} · {num(lang, e.minutes)} {lang === "bn" ? "মিনিট" : "min"}</span></li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {videos.length > 0 && <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{videos.map((a) => <StoryCard key={a.id} a={a} />)}</div>}
    </div>
  );
}
