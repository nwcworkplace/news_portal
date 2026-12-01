import Link from "next/link";
import { articlePath, byLang, categories, divisions } from "@/lib/data";
import { href, t, type Lang } from "@/lib/i18n";
import { DateLine, Ticker } from "./client";
import { CookieBar, LoginLink, MenuDrawer, NavSearch, PrefsBoot, SocialIcon, ThemeToggle, type MenuGroup } from "./widgets";
import { Thumb } from "./portal";

const L = (lang: Lang, bn: string, en: string) => (lang === "bn" ? bn : en);

export function Logo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const s = { sm: ["text-[1.15rem]", "text-[1.3rem]"], md: ["text-[1.7rem]", "text-[1.95rem]"], lg: ["text-4xl", "text-[2.6rem]"] }[size];
  return (
    <span className="inline-flex flex-col font-display leading-[0.85] tracking-tight" aria-label="True News">
      <span className={`${s[0]} font-light`}>True</span>
      <span className={`${s[1]} font-extrabold`}>News.</span>
    </span>
  );
}

/** The True News mark: white wordmark on the brand red tile. */
export function LogoTile({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  return (
    <span className={`inline-block rounded-sm bg-[#D40000] text-white ${size === "sm" ? "px-2 py-1.5" : "px-3 py-2"}`}>
      <Logo size={size} />
    </span>
  );
}

export function SampleBanner({ lang }: { lang: Lang }) {
  return (
    <div className="bg-slate-900 px-4 py-1.5 text-center text-xs text-white print:hidden">
      {t(lang).sample}{" "}
      <Link href="/admin" className="font-semibold underline underline-offset-2">Newsroom system →</Link>
    </div>
  );
}

const sectionHref = (lang: Lang, slug: string) =>
  href(lang, slug === "country" ? "/country" : slug === "fact-check" ? "/fact-check" : `/category/${slug}`);

export function services(lang: Lang) {
  return [
    ["/epaper", L(lang, "ই-পেপার", "E-paper")],
    ["/jobs", L(lang, "চাকরি", "Jobs")],
    ["/classifieds", L(lang, "শ্রেণিবদ্ধ বিজ্ঞাপন", "Classifieds")],
    ["/directory", L(lang, "ব্যবসা নির্দেশিকা", "Business directory")],
    ["/events", L(lang, "ইভেন্ট ও টিকিট", "Events & tickets")],
    ["/elections", L(lang, "নির্বাচন", "Elections")],
    ["/sports", L(lang, "লাইভ স্কোর", "Live scores")],
    ["/markets", L(lang, "বাজারদর", "Market rates")],
    ["/education", L(lang, "শিক্ষা ও ফল", "Education & results")],
    ["/stories", L(lang, "ওয়েব স্টোরি", "Web stories")],
    ["/gallery", L(lang, "ছবি", "Photos")],
    ["/podcasts", L(lang, "পডকাস্ট", "Podcasts")],
    ["/map", L(lang, "মানচিত্রে খবর", "News map")],
    ["/assistant", L(lang, "এআই নিউজ সহকারী", "AI news assistant")],
  ] as const;
}

export function joinLinks(lang: Lang) {
  return [
    ["/membership", L(lang, "সদস্যপদ", "Membership")],
    ["/donate", L(lang, "সহায়তা করুন", "Support us")],
    ["/send-news", L(lang, "খবর পাঠান", "Send us news")],
    ["/secure-tip", L(lang, "গোপনে তথ্য দিন", "Send a secure tip")],
    ["/complaints", L(lang, "অভিযোগ ও সংশোধন", "Complaints & corrections")],
    ["/verify", L(lang, "প্রেস কার্ড যাচাই", "Verify a press card")],
    ["/support", L(lang, "সহায়তা কেন্দ্র", "Help centre")],
    ["/account", L(lang, "আমার অ্যাকাউন্ট", "My account")],
  ] as const;
}

function menuGroups(lang: Lang): MenuGroup[] {
  const cats = categories.filter((c) => lang === "bn" || c.inEnglish);
  return [
    {
      title: L(lang, "বিভাগ", "Sections"),
      links: [{ label: L(lang, "সর্বশেষ", "Latest"), href: href(lang, "/latest") }, ...cats.map((c) => ({ label: c.name[lang], href: sectionHref(lang, c.slug) })), { label: L(lang, "ভিডিও", "Video"), href: href(lang, "/tv") }, { label: L(lang, "লাইভ", "Live"), href: href(lang, "/live/cyclone") }],
    },
    { title: L(lang, "সারাদেশ", "Bangladesh"), links: divisions.map((d) => ({ label: d.name[lang], href: href(lang, `/country#${d.slug}`) })).concat([{ label: L(lang, "৬৪ জেলা", "All 64 districts"), href: href(lang, "/country") }]) },
    { title: L(lang, "সেবা", "Services"), links: services(lang).map(([p, l]) => ({ label: l, href: href(lang, p) })) },
    {
      title: L(lang, "ট্রু নিউজ", "True News"),
      links: [...joinLinks(lang).map(([p, l]) => ({ label: l, href: href(lang, p) })), { label: L(lang, "আমাদের সম্পর্কে", "About us"), href: href(lang, "/info/about") }, { label: L(lang, "সম্পাদকীয় নীতি", "Editorial policy"), href: href(lang, "/info/editorial-policy") }, { label: L(lang, "আর্কাইভ", "Archive"), href: href(lang, "/archive") }],
    },
  ];
}

export function Header({ lang }: { lang: Lang }) {
  const d = t(lang);
  const all = byLang(lang).filter((a) => a.type !== "sponsored");
  const trending = all.filter((a) => a.section !== "opinion").slice(3, 6);
  const nav = (lang === "bn"
    ? ["politics", "country", "economy", "international", "sports", "entertainment", "opinion", "education"]
    : ["national", "politics", "country", "economy", "international", "education", "technology", "opinion"]
  ).map((s) => categories.find((c) => c.slug === s)!);
  const breaking = all.filter((a) => a.breaking).concat(all.slice(0, 4));

  return (
    <header className="print:hidden">
      <PrefsBoot />
      <div className="mx-auto flex max-w-site items-center gap-6 px-4 py-3">
        <div className="shrink-0">
          <Link href={href(lang, "/")} aria-label={`${d.siteName}, ${d.home}`}>
            <span className="sm:hidden"><LogoTile size="sm" /></span>
            <span className="hidden sm:inline"><LogoTile /></span>
          </Link>
          <p className="mt-1.5 text-[0.68rem] text-slate-500 sm:text-[0.72rem]"><DateLine lang={lang} /></p>
        </div>
        <ul className="hidden min-w-0 flex-1 grid-cols-3 gap-4 lg:grid" aria-label={L(lang, "আলোচিত", "Trending")}>
          {trending.map((a) => (
            <li key={a.id} className="flex min-w-0 items-center gap-2.5">
              <Link href={href(lang, articlePath(a))} tabIndex={-1} aria-hidden="true" className="w-20 shrink-0"><Thumb tone={a.tone} ratio="aspect-[4/3]" /></Link>
              <Link href={href(lang, articlePath(a))} className="line-clamp-3 text-[0.88rem] font-semibold leading-snug hover:text-[#B00000]">{a.title}</Link>
            </li>
          ))}
        </ul>
      </div>

      <nav aria-label={d.menu} className="sticky top-0 z-30 border-y border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-site flex-wrap items-center gap-x-1 px-2 sm:px-4 md:flex-nowrap">
          <MenuDrawer lang={lang} groups={menuGroups(lang)} dateLine={<DateLine lang={lang} />} />
          <div className="scroll-x order-last -mx-2 flex w-[calc(100%+1rem)] min-w-0 items-center gap-0.5 border-t border-slate-100 px-1 text-[0.95rem] font-semibold md:order-none md:mx-0 md:w-auto md:flex-1 md:border-0 md:px-0">
            <Link href={href(lang, "/latest")} className="shrink-0 px-2.5 py-3 hover:text-[#B00000]">{d.latest}</Link>
            {nav.map((c) => <Link key={c.slug} href={sectionHref(lang, c.slug)} className="shrink-0 px-2.5 py-3 hover:text-[#B00000]">{c.name[lang]}</Link>)}
            <Link href={href(lang, "/tv")} className="shrink-0 px-2.5 py-3 hover:text-[#B00000]">{L(lang, "ভিডিও", "Video")}</Link>
            <Link href={href(lang, "/fact-check")} className="shrink-0 px-2.5 py-3 text-[#D40000] hover:text-[#B00000]">{d.factCheck}</Link>
            <Link href={href(lang, "/jobs")} className="shrink-0 px-2.5 py-3 hover:text-[#B00000]">{L(lang, "চাকরি", "Jobs")}</Link>
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-1 pl-1">
            <NavSearch lang={lang} />
            <Link href={href(lang, "/epaper")} className="hidden h-10 items-center rounded px-2 text-[0.95rem] font-semibold hover:bg-slate-100 md:flex">{L(lang, "ই-পেপার", "E-paper")}</Link>
            <EditionLink lang={lang} />
            <ThemeToggle lang={lang} />
            <LoginLink lang={lang} />
          </div>
        </div>
      </nav>
      <div className="mx-auto max-w-site px-4 pt-3">
        <Ticker lang={lang} items={breaking.slice(0, 5).map((a) => ({ title: a.title, href: href(lang, articlePath(a)) }))} />
      </div>
    </header>
  );
}

function EditionLink({ lang }: { lang: Lang }) {
  return (
    <Link href={lang === "bn" ? "/en" : "/"} hrefLang={lang === "bn" ? "en" : "bn"} lang={lang === "bn" ? "en" : "bn"} className="flex h-10 items-center rounded px-2 text-[0.95rem] font-semibold hover:bg-slate-100">
      {lang === "bn" ? "Eng" : "বাংলা"}
    </Link>
  );
}

export function Footer({ lang }: { lang: Lang }) {
  const d = t(lang);
  const cats = categories.filter((c) => lang === "bn" || c.inEnglish);
  const policies: [string, string][] = [
    ["/info/about", d.about], ["/info/ownership", d.ownership], ["/info/editorial-policy", d.editorialPolicy], ["/info/fact-checking-policy", d.factPolicy],
    ["/info/corrections-policy", L(lang, "সংশোধনী নীতি", "Corrections policy")], ["/info/ai-policy", d.aiPolicy], ["/info/privacy", d.privacy], ["/info/terms", d.terms],
    ["/info/accessibility", d.accessibility], ["/info/advertise", d.advertise], ["/info/become-correspondent", d.becomeCorrespondent], ["/corrections", d.corrections],
  ];
  const col = "grid content-start gap-1.5 text-[0.9rem]";
  const head = "mb-2 text-[0.95rem] font-bold text-slate-900";
  return (
    <footer className="mt-14 border-t-4 border-[#D40000] bg-slate-50 print:hidden">
      <div className="mx-auto max-w-site px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-6 border-b border-slate-200 pb-6">
          <div>
            <Link href={href(lang, "/")} aria-label={d.siteName}><LogoTile /></Link>
            <p className="mt-2 text-sm text-slate-600">{d.tagline}</p>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold">{L(lang, "আমাদের অনুসরণ করুন", "Follow us")}</p>
            <div className="flex gap-2">
              {(["facebook", "youtube", "x", "instagram", "linkedin", "tiktok", "whatsapp", "telegram"] as const).map((n) => (
                <a key={n} href={`https://example.com/truenews/${n}`} aria-label={n} rel="noopener noreferrer" className="transition hover:scale-110"><SocialIcon name={n} /></a>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold">{L(lang, "অ্যাপ ডাউনলোড করুন", "Get the app")}</p>
            <div className="flex gap-2">
              {[["Google Play", "▶"], ["App Store", ""]].map(([n, g]) => (
                <a key={n} href={href(lang, "/info/app")} className="flex items-center gap-2 rounded-md bg-slate-900 px-3 py-1.5 text-white hover:bg-black">
                  <span className="text-lg">{g}</span>
                  <span className="leading-tight"><span className="block text-[0.6rem] uppercase text-white/70">{L(lang, "ডাউনলোড", "Get it on")}</span><span className="text-sm font-semibold">{n}</span></span>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-8 py-6 sm:grid-cols-2 lg:grid-cols-4">
          <div><h2 className={head}>{L(lang, "বিভাগ", "Sections")}</h2><ul className={`${col} grid-cols-2`}>{cats.map((c) => <li key={c.slug}><Link href={sectionHref(lang, c.slug)} className="text-slate-600 hover:text-[#B00000]">{c.name[lang]}</Link></li>)}</ul></div>
          <div><h2 className={head}>{L(lang, "সেবা", "Services")}</h2><ul className={col}>{services(lang).map(([p, l]) => <li key={p}><Link href={href(lang, p)} className="text-slate-600 hover:text-[#B00000]">{l}</Link></li>)}</ul></div>
          <div><h2 className={head}>{L(lang, "যুক্ত হোন", "Get involved")}</h2><ul className={col}>{joinLinks(lang).map(([p, l]) => <li key={p}><Link href={href(lang, p)} className="text-slate-600 hover:text-[#B00000]">{l}</Link></li>)}</ul></div>
          <div><h2 className={head}>{L(lang, "নীতি ও তথ্য", "Policies")}</h2><ul className={col}>{policies.map(([p, l]) => <li key={p}><Link href={href(lang, p)} className="text-slate-600 hover:text-[#B00000]">{l}</Link></li>)}</ul></div>
        </div>

        <div className="grid gap-2 border-t border-slate-200 pt-5 text-sm text-slate-600 md:grid-cols-[1fr_auto]">
          <div>
            <p>{d.editor}: [{L(lang, "নাম", "Name")}] · {d.publisher}: [{L(lang, "নাম", "Name")}]</p>
            <p>{L(lang, "ঠিকানা: [অফিসের ঠিকানা], ঢাকা, বাংলাদেশ · ফোন: [নম্বর] · ইমেইল: newsroom@truenews.press", "Address: [Office address], Dhaka, Bangladesh · Phone: [number] · Email: newsroom@truenews.press")}</p>
            <p className="text-xs text-slate-500">{d.registration}</p>
          </div>
          <div className="text-xs text-slate-500 md:text-right">
            <p>{L(lang, "© ২০২৬ ট্রু নিউজ। সর্বস্বত্ব সংরক্ষিত।", "© 2026 True News. All rights reserved.")}</p>
            <p><Link href="/admin" className="font-semibold text-slate-700 hover:underline">Newsroom (CMS) →</Link></p>
          </div>
        </div>
      </div>
      <CookieBar lang={lang} />
    </footer>
  );
}
