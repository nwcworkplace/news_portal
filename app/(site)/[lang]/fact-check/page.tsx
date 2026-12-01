import Link from "next/link";
import { StoryCard, cx, headFont } from "@/components/site/ui";
import { byLang, ratings, type Rating } from "@/lib/data";
import { href, t, type Lang } from "@/lib/i18n";

export default async function FactCheckHub({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  const d = t(lang);
  const items = byLang(lang).filter((a) => a.factcheck);
  return (
    <div className="py-6">
      <div className="rounded-lg bg-ink p-6 text-white">
        <p className="text-sm font-semibold uppercase tracking-widest text-white/70">True News</p>
        <h1 className={cx("text-4xl font-bold", headFont(lang))}>{d.factCheck}</h1>
        <p className="mt-2 max-w-2xl text-white/80">
          {lang === "bn" ? "ভাইরাল দাবি, ছবি ও ভিডিও যাচাই করে প্রমাণসহ রায় দিই। প্রতিটি রায়ের সঙ্গে পদ্ধতি প্রকাশ করা হয়।" : "We check viral claims, photos and videos and publish a rating with the evidence and our method."}
        </p>
        <Link href={href(lang, "/send-news?type=claim")} className="mt-4 inline-block rounded bg-brand px-4 py-2 font-semibold hover:bg-brand-ink">
          {lang === "bn" ? "যাচাইয়ের জন্য দাবি পাঠান" : "Send us a claim to check"}
        </Link>
      </div>
      <section aria-labelledby="scale" className="mt-6">
        <h2 id="scale" className={cx("text-lg font-bold", headFont(lang))}>{lang === "bn" ? "রেটিং স্কেল" : "Rating scale"}</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {(Object.keys(ratings) as Rating[]).map((r) => (
            <li key={r} className="flex items-start gap-2 rounded border border-line p-3 text-sm">
              <span className={cx("shrink-0 rounded px-2 py-0.5 text-xs font-bold text-white", ratings[r].tone)}>{ratings[r].label[lang]}</span>
              <span className="text-muted">{ratings[r].meaning[lang]}</span>
            </li>
          ))}
        </ul>
      </section>
      <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{items.map((a) => <StoryCard key={a.id} a={a} />)}</div>
    </div>
  );
}
