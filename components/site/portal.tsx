import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Play } from "lucide-react";
import type { Article } from "@/lib/data";
import { articlePath, categories } from "@/lib/data";
import { fmtDateTime, href, num, type Lang } from "@/lib/i18n";
import { storyImage, type PhotoInput } from "@/lib/photos";

export const L = (lang: Lang, bn: string, en: string) => (lang === "bn" ? bn : en);
export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

/** Fixed reference time so statically built pages show stable "x hours ago" labels for the sample stories. */
const REF = new Date("2026-12-01T12:00:00+06:00").getTime();
export function ago(lang: Lang, iso: string) {
  const m = Math.max(1, Math.round((REF - new Date(iso).getTime()) / 60000));
  if (m < 60) return lang === "bn" ? `${num("bn", m)} মিনিট আগে` : `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return lang === "bn" ? `${num("bn", h)} ঘণ্টা আগে` : `${h} hours ago`;
  const d = Math.round(h / 24);
  if (d < 7) return lang === "bn" ? `${num("bn", d)} দিন আগে` : `${d} day${d > 1 ? "s" : ""} ago`;
  return fmtDateTime(lang, iso);
}

/**
 * Story picture. Pass `story` to show its real photo (its own upload, or a
 * topic-matched free photo from the built-in library); the colour tone is the
 * placeholder while it loads.
 */
export function Thumb({ tone, ratio = "aspect-[16/10]", play, label, className, title, story, src, sizes = "(max-width: 640px) 45vw, 300px", priority }: { tone: [string, string]; ratio?: string; play?: boolean; label?: string; className?: string; title?: string; story?: PhotoInput & { lang?: Lang }; src?: string; sizes?: string; priority?: boolean }) {
  const img = src ? { src, alt: title ?? "" } : story ? storyImage(story, story.lang ?? "bn") : null;
  return (
    <div role="img" aria-label={title ?? img?.alt ?? ""} className={cx("photo relative w-full overflow-hidden bg-slate-200", ratio, className)} style={{ background: `linear-gradient(135deg, ${tone[0]}, ${tone[1]})` }}>
      {img ? (
        img.src.startsWith("/") ? (
          <Image src={img.src} alt="" fill sizes={sizes} priority={priority} className="object-cover" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- uploaded or AI images (data:/blob: URLs) bypass the optimiser
          <img src={img.src} alt="" className="absolute inset-0 h-full w-full object-cover" loading={priority ? "eager" : "lazy"} />
        )
      ) : (
        <svg aria-hidden="true" viewBox="0 0 160 100" className="absolute inset-0 h-full w-full opacity-[0.16]" preserveAspectRatio="xMidYMid slice">
          <path d="M0 78 Q40 58 80 70 T160 62 V100 H0Z" fill="#fff" />
          <path d="M0 88 Q50 74 100 84 T160 80 V100 H0Z" fill="#fff" opacity=".6" />
          <circle cx="122" cy="26" r="11" fill="#fff" />
        </svg>
      )}
      {play && (
        <span className="absolute left-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-[#D40000] text-white shadow">
          <Play size={15} fill="currentColor" className="translate-x-[1px]" />
        </span>
      )}
      {label && <span className="absolute bottom-2 left-2 rounded bg-black/60 px-1.5 py-0.5 font-mono text-[0.7rem] text-white">{label}</span>}
    </div>
  );
}

function kicker(a: Article) {
  if (a.breaking) return L(a.lang, "সরাসরি", "Live");
  if (a.factcheck) return L(a.lang, "ফ্যাক্ট চেক", "Fact check");
  if (a.type === "opinion") return L(a.lang, "মতামত", "Opinion");
  if (a.exclusive) return L(a.lang, "এক্সক্লুসিভ", "Exclusive");
  if (a.type === "sponsored") return L(a.lang, "বিজ্ঞাপন", "Sponsored");
  return a.shoulder;
}

export function Headline({ a, className, size = "md" }: { a: Article; className?: string; size?: "sm" | "md" | "lg" | "xl" }) {
  const k = kicker(a);
  const sz = { sm: "text-[0.98rem]", md: "text-[1.1rem]", lg: "text-[1.45rem]", xl: "text-[1.9rem] sm:text-[2.1rem]" }[size];
  return (
    <h3 className={cx("font-bold leading-snug text-slate-900", a.lang === "bn" ? "font-bn" : "font-sans", sz, className)}>
      <Link href={href(a.lang, articlePath(a))} className="hover:text-[#B00000]">
        {k && <span className="text-[#D40000]">{k} • </span>}
        {a.title}
      </Link>
    </h3>
  );
}

export function Time({ a }: { a: Article }) {
  return <p className="mt-1.5 text-[0.8rem] text-slate-500">{ago(a.lang, a.published)}</p>;
}

/** Text left, small thumbnail right: the left-column and "more" list item. */
export function ListItem({ a, summary = true, thumb = true }: { a: Article; summary?: boolean; thumb?: boolean }) {
  return (
    <article className="flex gap-3 border-b border-slate-200 py-3.5 last:border-0">
      <div className="min-w-0 flex-1">
        <Headline a={a} size="sm" />
        {summary && <p className="mt-1 line-clamp-2 text-[0.88rem] text-slate-600">{a.summary}</p>}
        <Time a={a} />
      </div>
      {thumb && <Link href={href(a.lang, articlePath(a))} tabIndex={-1} aria-hidden="true" className="w-[6.5rem] shrink-0 sm:w-28"><Thumb tone={a.tone} story={a} play={a.type === "video"} /></Link>}
    </article>
  );
}

/** Image on top, headline, summary, time. */
export function Tile({ a, summary = true, size = "md" }: { a: Article; summary?: boolean; size?: "sm" | "md" | "lg" }) {
  return (
    <article className="min-w-0">
      <Link href={href(a.lang, articlePath(a))} tabIndex={-1} aria-hidden="true"><Thumb tone={a.tone} story={a} play={a.type === "video"} /></Link>
      <Headline a={a} size={size} className="mt-2.5" />
      {summary && <p className="mt-1.5 line-clamp-3 text-[0.9rem] text-slate-600">{a.summary}</p>}
      <Time a={a} />
    </article>
  );
}

/** Lead story: big image left, headline and summary right on wide screens. */
export function Lead({ a }: { a: Article }) {
  return (
    <article className="grid gap-4 md:grid-cols-[1.15fr_1fr]">
      <Link href={href(a.lang, articlePath(a))} tabIndex={-1} aria-hidden="true"><Thumb tone={a.tone} story={a} ratio="aspect-[4/3]" play={a.type === "video"} priority sizes="(max-width: 768px) 100vw, 560px" /></Link>
      <div className="min-w-0">
        <Headline a={a} size="xl" className="!text-[1.75rem] sm:!text-[2rem]" />
        <p className="mt-3 text-[0.98rem] leading-relaxed text-slate-700">{a.summary}</p>
        <Time a={a} />
      </div>
    </article>
  );
}

/** Image with the headline laid over a dark gradient. */
export function Overlay({ a, ratio = "aspect-[16/10]", big }: { a: Article; ratio?: string; big?: boolean }) {
  return (
    <article className="relative min-w-0 overflow-hidden">
      <Thumb tone={a.tone} story={a} ratio={ratio} play={a.type === "video"} sizes="(max-width: 768px) 100vw, 640px" />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 pt-16">
        <h3 className={cx("font-bold leading-snug text-white", a.lang === "bn" ? "font-bn" : "font-sans", big ? "text-[1.5rem] sm:text-[1.8rem]" : "text-[1.05rem]")}>
          <Link href={href(a.lang, articlePath(a))} className="hover:underline">{a.title}</Link>
        </h3>
        <p className="mt-1 text-xs text-white/70">{ago(a.lang, a.published)}</p>
      </div>
    </article>
  );
}

export function SectionTitle({ title, link, lang, tone = "text-[#D40000]" }: { title: string; link?: string; lang: Lang; tone?: string }) {
  const inner = <>{title}{link && <ChevronRight size={20} strokeWidth={2.6} />}</>;
  return (
    <h2 className={cx("mb-3 flex items-center gap-1 border-t-2 border-slate-900 pt-2.5 text-[1.3rem] font-bold", lang === "bn" ? "font-bn" : "font-sans", tone)}>
      {link ? <Link href={link} className="flex items-center gap-1 hover:opacity-80">{inner}</Link> : inner}
    </h2>
  );
}

// Ad slots are client components filled by the ad engine.
export { AdBand, SideAd } from "./ad-slot";

export function PageTitle({ lang, title, links }: { lang: Lang; title: string; links?: { label: string; href: string }[] }) {
  return (
    <div className="mb-5">
      <h1 className={cx("text-[2rem] font-bold text-[#D40000]", lang === "bn" ? "font-bn" : "font-sans")}>{title}</h1>
      {links && links.length > 0 && (
        <nav aria-label={title} className="scroll-x mt-2 flex gap-5 border-b border-slate-200 pb-2 text-[0.9rem] text-slate-600">
          {links.map((l) => <Link key={l.href} href={l.href} className="shrink-0 hover:text-[#B00000]">{l.label}</Link>)}
        </nav>
      )}
    </div>
  );
}

export const catName = (slug: string, lang: Lang) => categories.find((c) => c.slug === slug)?.name[lang] ?? slug;

export function VideoCard({ v, lang, dark, wide }: { v: { id: number; title: string; minutes: number; published: string; tone: [string, string] }; lang: Lang; dark?: boolean; wide?: boolean }) {
  return (
    <article className={cx("min-w-0 shrink-0 snap-start", wide ? "w-full" : "w-[15.5rem] sm:w-[17rem]")}>
      <Link href={href(lang, `/tv/v/${v.id}`)} tabIndex={-1} aria-hidden="true"><Thumb tone={v.tone} story={v} ratio="aspect-video" play label={`${num(lang, v.minutes)}:${num(lang, "00")}`} /></Link>
      <h3 className={cx("mt-2 font-bold leading-snug", lang === "bn" ? "font-bn" : "font-sans", dark ? "text-white" : "text-slate-900")}>
        <Link href={href(lang, `/tv/v/${v.id}`)} className="hover:underline">{v.title}</Link>
      </h3>
      <p className={cx("mt-1 text-xs", dark ? "text-white/60" : "text-slate-500")}>{ago(lang, v.published)}</p>
    </article>
  );
}

/** Prayer times and weather for Dhaka (sample values; the live version reads the data feeds). */
export function PrayerWeather({ lang }: { lang: Lang }) {
  const times: [string, string, string][] = [["ফজর", "Fajr", "05:05"], ["সূর্যোদয়", "Sunrise", "06:24"], ["জোহর", "Dhuhr", "11:51"], ["আসর", "Asr", "15:35"], ["মাগরিব", "Maghrib", "17:14"], ["এশা", "Isha", "18:34"]];
  return (
    <section className="rounded border border-slate-200 p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-[1.05rem] font-bold text-[#D40000]">🌤️ {L(lang, "ঢাকা", "Dhaka")}</h3>
        <p className="text-2xl font-bold">{num(lang, 24)}°</p>
      </div>
      <p className="text-sm text-slate-600">{L(lang, "আংশিক মেঘলা · আর্দ্রতা ৬২% · একিউআই ১৬৮ (অস্বাস্থ্যকর)", "Partly cloudy · Humidity 62% · AQI 168 (unhealthy)")}</p>
      <h4 className="mt-3 text-sm font-bold">🕌 {L(lang, "নামাজের সময়সূচি", "Prayer times")}</h4>
      <dl className="mt-1 grid grid-cols-3 gap-1.5 text-center text-xs">
        {times.map(([b, e, tm]) => (
          <div key={e} className="rounded bg-slate-50 py-1.5"><dt className="text-slate-500">{L(lang, b, e)}</dt><dd className="font-semibold">{num(lang, tm)}</dd></div>
        ))}
      </dl>
      <p className="mt-2 text-[0.7rem] text-slate-500">{L(lang, "নমুনা মান; ইসলামিক ফাউন্ডেশন ও আবহাওয়া অধিদপ্তরের ফিড যুক্ত হবে।", "Sample values; Islamic Foundation and BMD feeds plug in here.")}</p>
    </section>
  );
}

export function NumberedList({ items }: { items: Article[] }) {
  return (
    <ol className="divide-y divide-slate-200">
      {items.map((a, i) => (
        <li key={a.id} className="flex gap-3 py-3">
          <span className="w-8 shrink-0 text-[1.9rem] font-bold leading-none text-slate-300">{num(a.lang, i + 1)}</span>
          <div className="min-w-0"><Headline a={a} size="sm" /><Time a={a} /></div>
        </li>
      ))}
    </ol>
  );
}

/** A section box: one tile and a few headlines. */
export function SectionBox({ lang, title, link, items }: { lang: Lang; title: string; link: string; items: Article[] }) {
  const [first, ...rest] = items;
  if (!first) return null;
  return (
    <section className="min-w-0">
      <SectionTitle lang={lang} title={title} link={link} />
      <Tile a={first} summary={false} />
      <ul className="mt-2">
        {rest.slice(0, 3).map((a) => <li key={a.id} className="border-t border-slate-200 py-2.5"><Headline a={a} size="sm" /></li>)}
      </ul>
    </section>
  );
}
