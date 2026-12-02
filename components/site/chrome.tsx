import Link from "next/link";
import { categories, divisions, navCategories } from "@/lib/data";
import { href, t, type Lang } from "@/lib/i18n";
import { DateLine, LangSwitch } from "./client";
import { CookieBar, LoginLink, MenuDrawer, NavSearch, PrefsBoot, SocialIcon, ThemeToggle, type MenuGroup } from "./widgets";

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
    <div className="bg-ink px-4 py-1.5 text-center text-xs text-white print:hidden">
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
    ["/advertise", L(lang, "বিজ্ঞাপন দিন", "Advertise")],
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
  const cats = navCategories
    .map((s) => categories.find((c) => c.slug === s)!)
    .filter((c) => lang === "bn" || c.inEnglish);
  const onBrand = "rounded border border-white/40 px-2.5 py-1 text-sm hover:bg-white/10";
  return (
    <header className="print:hidden">
      <PrefsBoot />
      <div className="bg-brand text-white">
        <div className="mx-auto flex max-w-site items-end justify-between gap-4 px-4 py-4">
          <Link href={href(lang, "/")} className="shrink-0" aria-label={`${d.siteName}, ${d.home}`}>
            <Logo />
          </Link>
          <div className="hidden text-right text-sm text-white/85 md:block">
            <DateLine lang={lang} />
            <div className="mt-1 text-xs text-white/70">{d.tagline}</div>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Link href={href(lang, "/search")} className={`hidden sm:inline-block ${onBrand}`}>{d.search}</Link>
            <LangSwitch lang={lang} />
            <ThemeToggle lang={lang} className={`grid h-[1.95rem] w-[1.95rem] place-items-center ${onBrand} !px-0`} />
            <LoginLink lang={lang} className={`flex items-center gap-1.5 font-semibold ${onBrand}`} />
          </div>
        </div>
      </div>
      <nav aria-label={d.menu} className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-site items-center gap-1 px-2 sm:px-4">
          <MenuDrawer lang={lang} groups={menuGroups(lang)} dateLine={<DateLine lang={lang} />} />
          <div className="scroll-x flex min-w-0 flex-1 gap-1 py-2 text-[0.95rem] font-medium">
            <Link href={href(lang, "/latest")} className="shrink-0 rounded px-2.5 py-1 hover:bg-wash">{d.latest}</Link>
            {cats.map((c) => (
              <Link key={c.slug} href={sectionHref(lang, c.slug)} className="shrink-0 rounded px-2.5 py-1 hover:bg-wash">
                {c.name[lang]}
              </Link>
            ))}
            <Link href={href(lang, "/tv")} className="shrink-0 rounded px-2.5 py-1 hover:bg-wash">{d.tv}</Link>
            <Link href={href(lang, "/epaper")} className="shrink-0 rounded px-2.5 py-1 hover:bg-wash">{L(lang, "ই-পেপার", "E-paper")}</Link>
            <Link href={href(lang, "/fact-check")} className="shrink-0 rounded bg-brand-soft px-2.5 py-1 font-semibold text-brand-ink hover:bg-brand hover:text-white">{d.factCheck}</Link>
          </div>
          <NavSearch lang={lang} />
        </div>
      </nav>
    </header>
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
  const head = "mb-2 text-[0.95rem] font-bold text-white";
  return (
    <footer className="mt-16 bg-ink text-white/85 print:hidden">
      <div className="mx-auto max-w-site px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-6 border-b border-white/10 pb-6">
          <div>
            <Link href={href(lang, "/")} aria-label={d.siteName}><LogoTile /></Link>
            <p className="mt-2 text-sm text-white/75">{d.tagline}</p>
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
                <a key={n} href={href(lang, "/info/app")} className="flex items-center gap-2 rounded-md bg-white/10 px-3 py-1.5 text-white hover:bg-white/20">
                  <span className="text-lg">{g}</span>
                  <span className="leading-tight"><span className="block text-[0.6rem] uppercase text-white/70">{L(lang, "ডাউনলোড", "Get it on")}</span><span className="text-sm font-semibold">{n}</span></span>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-8 py-6 sm:grid-cols-2 lg:grid-cols-4">
          <div><h2 className={head}>{L(lang, "বিভাগ", "Sections")}</h2><ul className={`${col} grid-cols-2`}>{cats.map((c) => <li key={c.slug}><Link href={sectionHref(lang, c.slug)} className="text-white/75 hover:text-white hover:underline">{c.name[lang]}</Link></li>)}</ul></div>
          <div><h2 className={head}>{L(lang, "সেবা", "Services")}</h2><ul className={col}>{services(lang).map(([p, l]) => <li key={p}><Link href={href(lang, p)} className="text-white/75 hover:text-white hover:underline">{l}</Link></li>)}</ul></div>
          <div><h2 className={head}>{L(lang, "যুক্ত হোন", "Get involved")}</h2><ul className={col}>{joinLinks(lang).map(([p, l]) => <li key={p}><Link href={href(lang, p)} className="text-white/75 hover:text-white hover:underline">{l}</Link></li>)}</ul></div>
          <div><h2 className={head}>{L(lang, "নীতি ও তথ্য", "Policies")}</h2><ul className={col}>{policies.map(([p, l]) => <li key={p}><Link href={href(lang, p)} className="text-white/75 hover:text-white hover:underline">{l}</Link></li>)}</ul></div>
        </div>

        <div className="grid gap-2 border-t border-white/10 pt-5 text-sm text-white/70 md:grid-cols-[1fr_auto]">
          <div>
            <p>{d.editor}: [{L(lang, "নাম", "Name")}] · {d.publisher}: [{L(lang, "নাম", "Name")}]</p>
            <p>{L(lang, "ঠিকানা: [অফিসের ঠিকানা], ঢাকা, বাংলাদেশ · ফোন: [নম্বর] · ইমেইল: newsroom@truenews.press", "Address: [Office address], Dhaka, Bangladesh · Phone: [number] · Email: newsroom@truenews.press")}</p>
            <p className="text-xs text-white/60">{d.registration}</p>
          </div>
          <div className="text-xs text-white/60 md:text-right">
            <p>{L(lang, "© ২০২৬ ট্রু নিউজ। সর্বস্বত্ব সংরক্ষিত।", "© 2026 True News. All rights reserved.")}</p>
            <p><Link href="/admin" className="font-semibold text-white hover:underline">Newsroom (CMS) →</Link></p>
          </div>
        </div>
      </div>
      <CookieBar lang={lang} />
    </footer>
  );
}
