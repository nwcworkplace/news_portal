import Link from "next/link";
import type { Article } from "@/lib/data";
import { articlePath, categories, findAuthor, findDistrict, ratings } from "@/lib/data";
import { fmtDateTime, href, t, type Lang } from "@/lib/i18n";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

export function headFont(lang: Lang) {
  return lang === "bn" ? "font-bn" : "font-display";
}

/** Photo placeholder. Real builds use next/image with AVIF/WebP and a focal point. */
export function Photo({ a, ratio = "aspect-[16/9]", label = true, className }: { a: Article; ratio?: string; label?: boolean; className?: string }) {
  return (
    <div
      role="img"
      aria-label={a.title}
      className={cx("relative w-full overflow-hidden rounded-md", ratio, className)}
      style={{ background: `linear-gradient(135deg, ${a.tone[0]}, ${a.tone[1]})` }}
    >
      <svg aria-hidden="true" viewBox="0 0 120 60" className="absolute inset-0 h-full w-full opacity-[0.12]" preserveAspectRatio="xMidYMid slice">
        <path d="M0 45 Q30 30 60 40 T120 35 V60 H0Z" fill="#fff" />
        <circle cx="92" cy="16" r="7" fill="#fff" />
      </svg>
      {a.type === "video" && (
        <span className="absolute inset-0 grid place-items-center">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-white/90 text-brand shadow">
            <svg viewBox="0 0 24 24" className="h-5 w-5 translate-x-0.5" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
          </span>
        </span>
      )}
      {label && a.breaking && <span className="absolute left-2 top-2 rounded bg-brand px-2 py-0.5 text-xs font-semibold text-white">{t(a.lang).breaking}</span>}
    </div>
  );
}

export function Kicker({ a }: { a: Article }) {
  const d = t(a.lang);
  if (a.type === "sponsored") return <span className="text-xs font-semibold uppercase tracking-wide text-amber-700">{d.sponsored}</span>;
  if (a.type === "opinion") return <span className="text-xs font-semibold uppercase tracking-wide text-muted">{d.opinion}</span>;
  if (a.factcheck) {
    const r = ratings[a.factcheck.rating];
    return <span className={cx("rounded px-1.5 py-0.5 text-xs font-semibold text-white", r.tone)}>{d.factCheck}: {r.label[a.lang]}</span>;
  }
  const cat = categories.find((c) => c.slug === a.section);
  return <span className="text-xs font-semibold uppercase tracking-wide text-brand-ink">{a.shoulder ?? cat?.name[a.lang]}</span>;
}

export function StoryCard({ a, variant = "standard" }: { a: Article; variant?: "lead" | "standard" | "compact" | "row" }) {
  const lang = a.lang;
  const link = href(lang, articlePath(a));
  if (variant === "compact") {
    return (
      <article className="border-b border-line py-3 last:border-0">
        <Kicker a={a} />
        <h3 className={cx("mt-1 text-[1.02rem] font-semibold leading-snug", headFont(lang))}>
          <Link href={link} className="hover:text-brand-ink">{a.title}</Link>
        </h3>
      </article>
    );
  }
  if (variant === "row") {
    return (
      <article className="grid grid-cols-[7rem_1fr] gap-3 border-b border-line py-3 last:border-0 sm:grid-cols-[10rem_1fr]">
        <Link href={link} tabIndex={-1} aria-hidden="true"><Photo a={a} ratio="aspect-[4/3]" label={false} /></Link>
        <div className="min-w-0">
          <Kicker a={a} />
          <h3 className={cx("mt-1 font-semibold leading-snug", headFont(lang))}><Link href={link} className="hover:text-brand-ink">{a.title}</Link></h3>
          <p className="mt-1 line-clamp-2 text-sm text-muted">{a.summary}</p>
          <Meta a={a} />
        </div>
      </article>
    );
  }
  const lead = variant === "lead";
  return (
    <article className="min-w-0">
      <Link href={link} tabIndex={-1} aria-hidden="true"><Photo a={a} ratio={lead ? "aspect-[16/9]" : "aspect-[3/2]"} /></Link>
      <div className="mt-3"><Kicker a={a} /></div>
      <h3 className={cx("mt-1 font-bold leading-tight", headFont(lang), lead ? "text-2xl sm:text-[2rem]" : "text-lg")}>
        <Link href={link} className="hover:text-brand-ink">{a.title}</Link>
      </h3>
      <p className={cx("mt-2 text-muted", lead ? "text-base" : "line-clamp-3 text-sm")}>{a.summary}</p>
      <Meta a={a} />
    </article>
  );
}

export function Meta({ a }: { a: Article }) {
  const au = findAuthor(a.author);
  const dist = a.district ? findDistrict(a.district) : undefined;
  return (
    <p className="mt-2 text-xs text-muted">
      {au?.name[a.lang]}
      {au?.generic && dist ? `, ${dist.name[a.lang]}` : ""} · <time dateTime={a.published}>{fmtDateTime(a.lang, a.published)}</time>
    </p>
  );
}

export function SectionHead({ title, link, lang }: { title: string; link?: string; lang: Lang }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3 border-b-2 border-ink pb-1.5">
      <h2 className={cx("text-xl font-bold", headFont(lang))}>{title}</h2>
      {link && <Link href={link} className="text-sm font-medium text-brand-ink hover:underline">{t(lang).viewAll} →</Link>}
    </div>
  );
}

export function AdSlot({ lang, size, className }: { lang: Lang; size: string; className?: string }) {
  return (
    <aside aria-label={t(lang).advertisement} className={cx("grid place-items-center rounded border border-dashed border-line bg-wash text-center text-xs text-muted", className)}>
      <div className="py-3">
        <div className="font-semibold uppercase tracking-wide">{t(lang).advertisement}</div>
        <div className="font-mono">{size} · Google Ad Manager slot</div>
      </div>
    </aside>
  );
}

export function PhaseNote({ phase, children }: { phase: "P2" | "P3"; children: React.ReactNode }) {
  return (
    <p className="my-4 rounded border border-line bg-wash px-3 py-2 text-xs text-muted">
      <span className="mr-2 rounded bg-ink px-1.5 py-0.5 font-semibold text-white">{phase === "P2" ? "Should-have" : "Later"}</span>
      {children}
    </p>
  );
}
