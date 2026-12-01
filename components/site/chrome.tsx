import Link from "next/link";
import { categories, navCategories } from "@/lib/data";
import { href, t, type Lang } from "@/lib/i18n";
import { DateLine, LangSwitch } from "./client";

export function Logo({ size = "md" }: { size?: "md" | "lg" }) {
  return (
    <span className="inline-flex flex-col font-display leading-[0.85] tracking-tight" aria-label="True News">
      <span className={size === "lg" ? "text-4xl font-light" : "text-[1.7rem] font-light"}>True</span>
      <span className={size === "lg" ? "text-[2.6rem] font-extrabold" : "text-[1.95rem] font-extrabold"}>News.</span>
    </span>
  );
}

export function SampleBanner({ lang }: { lang: Lang }) {
  return (
    <div className="bg-ink px-4 py-1.5 text-center text-xs text-white">
      {t(lang).sample}{" "}
      <Link href="/admin" className="font-semibold underline underline-offset-2">Newsroom system →</Link>
    </div>
  );
}

export function Header({ lang }: { lang: Lang }) {
  const d = t(lang);
  const cats = navCategories
    .map((s) => categories.find((c) => c.slug === s)!)
    .filter((c) => lang === "bn" || c.inEnglish);
  return (
    <header>
      <div className="bg-brand text-white">
        <div className="mx-auto flex max-w-site items-end justify-between gap-4 px-4 py-4">
          <Link href={href(lang, "/")} className="shrink-0" aria-label={`${d.siteName}, ${d.home}`}>
            <Logo />
          </Link>
          <div className="hidden text-right text-sm text-white/85 md:block">
            <DateLine lang={lang} />
            <div className="mt-1 text-xs text-white/70">{d.tagline}</div>
          </div>
          <div className="flex items-center gap-2">
            <Link href={href(lang, "/search")} className="rounded border border-white/40 px-2.5 py-1 text-sm hover:bg-white/10">{d.search}</Link>
            <LangSwitch lang={lang} />
          </div>
        </div>
      </div>
      <nav aria-label={d.menu} className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
        <div className="scroll-x mx-auto flex max-w-site gap-1 px-4 py-2 text-[0.95rem] font-medium">
          <Link href={href(lang, "/latest")} className="shrink-0 rounded px-2.5 py-1 hover:bg-wash">{d.latest}</Link>
          {cats.map((c) => (
            <Link key={c.slug} href={href(lang, c.slug === "country" ? "/country" : `/category/${c.slug}`)} className="shrink-0 rounded px-2.5 py-1 hover:bg-wash">
              {c.name[lang]}
            </Link>
          ))}
          <Link href={href(lang, "/tv")} className="shrink-0 rounded px-2.5 py-1 hover:bg-wash">{d.tv}</Link>
          <Link href={href(lang, "/fact-check")} className="shrink-0 rounded bg-brand-soft px-2.5 py-1 font-semibold text-brand-ink hover:bg-brand hover:text-white">{d.factCheck}</Link>
        </div>
      </nav>
    </header>
  );
}

export function Footer({ lang }: { lang: Lang }) {
  const d = t(lang);
  const trust: [string, string][] = [
    ["/info/about", d.about], ["/info/ownership", d.ownership], ["/info/editorial-policy", d.editorialPolicy],
    ["/info/fact-checking-policy", d.factPolicy], ["/info/corrections-policy", d.corrections], ["/info/ai-policy", d.aiPolicy],
    ["/info/privacy", d.privacy], ["/info/terms", d.terms], ["/info/accessibility", d.accessibility],
  ];
  const act: [string, string][] = [
    ["/send-news", d.sendNews], ["/complaints", d.complaints], ["/corrections", d.corrections], ["/archive", d.archive],
    ["/info/advertise", d.advertise], ["/info/become-correspondent", d.becomeCorrespondent],
  ];
  return (
    <footer className="mt-16 bg-ink text-white/85">
      <div className="mx-auto grid max-w-site gap-8 px-4 py-10 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <div className="inline-block rounded bg-brand p-3 text-white"><Logo /></div>
          <p className="mt-4 text-sm">{d.tagline}</p>
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
            <dt className="text-white/60">{d.editor}</dt><dd>[{lang === "bn" ? "নাম" : "Name"}]</dd>
            <dt className="text-white/60">{d.publisher}</dt><dd>[{lang === "bn" ? "নাম" : "Name"}]</dd>
          </dl>
          <p className="mt-3 text-xs text-white/60">{d.registration}</p>
        </div>
        <ul className="grid content-start gap-1.5 text-sm">
          {trust.map(([p, l]) => <li key={p}><Link href={href(lang, p)} className="hover:text-white hover:underline">{l}</Link></li>)}
        </ul>
        <ul className="grid content-start gap-1.5 text-sm">
          {act.map(([p, l]) => <li key={p}><Link href={href(lang, p)} className="hover:text-white hover:underline">{l}</Link></li>)}
          <li className="pt-2"><Link href="/admin" className="font-semibold text-white hover:underline">Newsroom (CMS) →</Link></li>
        </ul>
      </div>
      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-white/60">© 2026 True News · truenews.press</div>
    </footer>
  );
}
