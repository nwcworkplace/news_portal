"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Children, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Bookmark, BookmarkCheck, ChevronLeft, ChevronRight, Menu, Minus, Moon, Plus, Printer, Search, Square, Sun, User, Volume2, X,
} from "lucide-react";
import { applyPrefs, usePrefs, useReader } from "@/lib/reader";
import type { Lang } from "@/lib/i18n";

const L = (lang: Lang, bn: string, en: string) => (lang === "bn" ? bn : en);
const bnNum = (lang: Lang, n: number | string) => (lang === "bn" ? String(n).replace(/\d/g, (x) => "০১২৩৪৫৬৭৮৯"[+x]) : String(n));
const base = (lang: Lang, p: string) => (lang === "bn" ? p : `/en${p === "/" ? "" : p}`);

export type MenuGroup = { title: string; links: { label: string; href: string }[] };

/* ---------------- header ---------------- */

/** Hamburger: full-height drawer with every section, division and service. */
export function MenuDrawer({ lang, groups, dateLine }: { lang: Lang; groups: MenuGroup[]; dateLine?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    ref.current?.querySelector<HTMLElement>("a,button")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-expanded={open} aria-label={L(lang, "সব বিভাগ ও সেবা", "All sections and services")} className="grid h-10 w-10 shrink-0 place-items-center rounded hover:bg-slate-100">
        <Menu size={22} />
      </button>
      {open && (
        <div className="fixed inset-0 z-50 bg-black/40" onClick={() => setOpen(false)}>
          <div ref={ref} role="dialog" aria-modal="true" aria-label={L(lang, "মেনু", "Menu")} onClick={(e) => e.stopPropagation()} className="h-full w-full max-w-5xl overflow-y-auto bg-white shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-3">
              <div className="text-sm text-slate-600">{dateLine}</div>
              <button type="button" onClick={() => setOpen(false)} aria-label={L(lang, "বন্ধ করুন", "Close")} className="grid h-10 w-10 place-items-center rounded hover:bg-slate-100"><X size={22} /></button>
            </div>
            <form action={base(lang, "/search")} className="flex gap-2 border-b border-slate-200 px-5 py-4">
              <input name="q" type="search" placeholder={L(lang, "কী খুঁজতে চান?", "What are you looking for?")} className="min-w-0 flex-1 rounded border border-slate-300 px-3 py-2" />
              <button className="rounded bg-[#D40000] px-4 font-semibold text-white">{L(lang, "খুঁজুন", "Search")}</button>
            </form>
            <div className="grid gap-x-8 gap-y-6 px-5 py-5 sm:grid-cols-2 lg:grid-cols-4">
              {groups.map((g) => (
                <section key={g.title}>
                  <h2 className="mb-2 border-b-2 border-[#D40000] pb-1 text-[0.95rem] font-bold">{g.title}</h2>
                  <ul className="grid gap-1 text-[0.95rem]">
                    {g.links.map((l) => <li key={l.href + l.label}><Link href={l.href} className="block py-0.5 text-slate-700 hover:text-[#B00000]">{l.label}</Link></li>)}
                  </ul>
                </section>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function NavSearch({ lang }: { lang: Lang }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex h-10 items-center gap-1.5 rounded px-2 text-[0.95rem] hover:bg-slate-100">
        <Search size={18} /><span className="hidden sm:inline">{L(lang, "খুঁজুন", "Search")}</span>
      </button>
      {open && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            router.push(`${base(lang, "/search")}?q=${encodeURIComponent(q)}`);
            setOpen(false);
          }}
          className="absolute right-0 top-11 z-40 flex w-[min(92vw,26rem)] gap-2 rounded border border-slate-200 bg-white p-2 shadow-lg"
        >
          <label htmlFor="nav-q" className="sr-only">{L(lang, "খুঁজুন", "Search")}</label>
          <input id="nav-q" autoFocus value={q} onChange={(e) => setQ(e.target.value)} type="search" placeholder={L(lang, "শিরোনাম, বিষয়, জেলা…", "Headline, topic, district…")} className="min-w-0 flex-1 rounded border border-slate-300 px-3 py-2 text-sm" />
          <VoiceSearch lang={lang} onText={(t) => router.push(`${base(lang, "/search")}?q=${encodeURIComponent(t)}`)} />
          <button className="rounded bg-[#D40000] px-3 text-sm font-semibold text-white">{L(lang, "খুঁজুন", "Go")}</button>
        </form>
      )}
    </div>
  );
}

type SR = { new (): { lang: string; interimResults: boolean; start(): void; onresult: (e: { results: { 0: { transcript: string } }[] }) => void; onend: () => void } };
export function VoiceSearch({ lang, onText }: { lang: Lang; onText: (t: string) => void }) {
  const [on, setOn] = useState(false);
  const [ok, setOk] = useState(false);
  useEffect(() => setOk(typeof window !== "undefined" && ("webkitSpeechRecognition" in window || "SpeechRecognition" in window)), []);
  if (!ok) return null;
  return (
    <button
      type="button"
      aria-label={L(lang, "কণ্ঠে খুঁজুন", "Voice search")}
      title={L(lang, "কণ্ঠে খুঁজুন", "Voice search")}
      onClick={() => {
        const w = window as unknown as { SpeechRecognition?: SR; webkitSpeechRecognition?: SR };
        const C = w.SpeechRecognition ?? w.webkitSpeechRecognition;
        if (!C) return;
        const r = new C();
        r.lang = lang === "bn" ? "bn-BD" : "en-GB";
        r.interimResults = false;
        r.onresult = (e) => onText(e.results[0][0].transcript);
        r.onend = () => setOn(false);
        setOn(true);
        r.start();
      }}
      className={`rounded border px-2 text-sm ${on ? "border-[#D40000] text-[#D40000]" : "border-slate-300"}`}
    >
      🎤
    </button>
  );
}

export function LoginLink({ lang, className }: { lang: Lang; className?: string }) {
  const { reader, ready } = useReader();
  const name = reader?.name || reader?.email;
  return (
    <Link href={base(lang, "/account")} className={className ?? "flex h-9 items-center gap-1.5 rounded bg-[#D40000] px-3 text-sm font-semibold text-white hover:bg-[#B00000]"}>
      <User size={16} />
      <span className="hidden max-w-[7rem] truncate sm:inline">{ready && name ? name : L(lang, "লগইন", "Log in")}</span><span className="sr-only sm:hidden">{L(lang, "লগইন", "Log in")}</span>
    </Link>
  );
}

/** Applies saved reading preferences (dark mode, font size) on every page. */
export function PrefsBoot() {
  useEffect(() => {
    applyPrefs();
    // PWA: offline page and cached stories. Only in production builds.
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  }, []);
  return null;
}

export function ThemeToggle({ lang, className }: { lang: Lang; className?: string }) {
  const { prefs, set } = usePrefs();
  const dark = prefs.theme === "dark";
  return (
    <button type="button" onClick={() => set({ theme: dark ? "light" : "dark" })} aria-pressed={dark} aria-label={L(lang, "ডার্ক মোড", "Dark mode")} title={L(lang, "ডার্ক মোড", "Dark mode")} className={className ?? "grid h-10 w-10 place-items-center rounded hover:bg-slate-100"}>
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

/* ---------------- layout helpers ---------------- */

/** Horizontal scroller with arrow buttons (topics, videos). */
export function Scroller({ children, label, dark, className }: { children: ReactNode; label: string; dark?: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const go = (dir: number) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });
  const btn = `absolute top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full shadow ${dark ? "bg-white/90 text-slate-900" : "border border-slate-200 bg-white"} hover:scale-105`;
  return (
    <div className={`relative ${className ?? ""}`} role="region" aria-label={label}>
      <button type="button" onClick={() => go(-1)} aria-label="‹" className={`${btn} -left-4`}><ChevronLeft size={18} /></button>
      <div ref={ref} className="scroll-x flex snap-x gap-4 scroll-smooth px-1">{children}</div>
      <button type="button" onClick={() => go(1)} aria-label="›" className={`${btn} -right-4`}><ChevronRight size={18} /></button>
    </div>
  );
}

export function Tabs({ tabs, className }: { tabs: { label: string; content: ReactNode }[]; className?: string }) {
  const [i, setI] = useState(0);
  return (
    <div className={className}>
      <div role="tablist" className="flex border-b border-slate-200">
        {tabs.map((t, k) => (
          <button key={t.label} role="tab" aria-selected={i === k} type="button" onClick={() => setI(k)} className={`-mb-px flex-1 border-b-2 px-2 py-2 text-[0.95rem] font-semibold ${i === k ? "border-[#D40000] text-[#D40000]" : "border-transparent text-slate-600 hover:text-slate-900"}`}>
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel">{tabs[i]?.content}</div>
    </div>
  );
}

/** Reveals server-rendered items a few at a time. */
export function LoadMore({ children, initial = 8, step = 8, label }: { children: ReactNode; initial?: number; step?: number; label: string }) {
  const all = Children.toArray(children);
  const [n, setN] = useState(initial);
  return (
    <>
      {all.slice(0, n)}
      {n < all.length && (
        <div className="mt-4 text-center">
          <button type="button" onClick={() => setN((x) => x + step)} className="rounded border border-slate-300 px-8 py-2 font-semibold hover:border-slate-900">{label}</button>
        </div>
      )}
    </>
  );
}

type Div = { slug: string; name: string; districts: { slug: string; name: string }[] };

/** "News from my area": division → district → upazila picker. */
export function AreaPicker({ lang, divisions, compact }: { lang: Lang; divisions: Div[]; compact?: boolean }) {
  const router = useRouter();
  const [dv, setDv] = useState("");
  const [ds, setDs] = useState("");
  const [up, setUp] = useState("");
  const dists = divisions.find((x) => x.slug === dv)?.districts ?? [];
  const distName = dists.find((x) => x.slug === ds)?.name ?? "";
  const upazilas = ds ? [L(lang, `${distName} সদর`, `${distName} Sadar`), ...["১", "২", "৩"].map((k, i) => L(lang, `উপজেলা ${k}`, `Upazila ${i + 1}`))] : [];
  const sel = "w-full rounded border border-slate-300 bg-white px-2 py-2 text-[0.92rem]";
  return (
    <form
      className={`rounded border border-slate-200 bg-slate-50 p-4 ${compact ? "" : ""}`}
      onSubmit={(e) => {
        e.preventDefault();
        if (ds) router.push(base(lang, `/country/${ds}`));
        else if (dv) router.push(base(lang, `/country#${dv}`));
      }}
    >
      <h3 className="mb-3 flex items-center gap-1.5 text-[1.05rem] font-bold text-[#D40000]">📍 {L(lang, "আমার এলাকার খবর", "News from my area")}</h3>
      <div className="grid gap-2">
        <label className="sr-only" htmlFor="ap-dv">{L(lang, "বিভাগ", "Division")}</label>
        <select id="ap-dv" className={sel} value={dv} onChange={(e) => { setDv(e.target.value); setDs(""); setUp(""); }}>
          <option value="">{L(lang, "বিভাগ", "Division")}</option>
          {divisions.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}
        </select>
        <label className="sr-only" htmlFor="ap-ds">{L(lang, "জেলা", "District")}</label>
        <select id="ap-ds" className={sel} value={ds} onChange={(e) => { setDs(e.target.value); setUp(""); }} disabled={!dv}>
          <option value="">{L(lang, "জেলা", "District")}</option>
          {dists.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}
        </select>
        <label className="sr-only" htmlFor="ap-up">{L(lang, "উপজেলা", "Upazila")}</label>
        <select id="ap-up" className={sel} value={up} onChange={(e) => setUp(e.target.value)} disabled={!ds}>
          <option value="">{L(lang, "উপজেলা", "Upazila")}</option>
          {upazilas.map((x) => <option key={x}>{x}</option>)}
        </select>
        <button className="rounded bg-[#D40000] py-2 font-semibold text-white hover:bg-[#B00000] disabled:opacity-50" disabled={!dv}>{L(lang, "খুঁজুন", "Find")}</button>
      </div>
    </form>
  );
}

/* ---------------- consent ---------------- */

export function CookieBar({ lang }: { lang: Lang }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try {
      const flags = JSON.parse(localStorage.getItem("tn:settings") ?? "{}")?.features;
      if (flags && flags.cookieBanner === false) return;
      setShow(!localStorage.getItem("tn:consent"));
    } catch {
      setShow(true);
    }
  }, []);
  if (!show) return null;
  const decide = (v: string) => {
    try {
      localStorage.setItem("tn:consent", JSON.stringify({ choice: v, at: new Date().toISOString() }));
    } catch {
      /* ignore */
    }
    setShow(false);
  };
  return (
    <div role="dialog" aria-label={L(lang, "কুকি সম্মতি", "Cookie consent")} className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 text-slate-900 px-4 py-3 shadow-[0_-4px_20px_rgba(0,0,0,.08)] backdrop-blur">
      <div className="mx-auto flex max-w-site flex-wrap items-center gap-3 text-sm">
        <p className="min-w-0 flex-1">
          {L(lang, "আমরা সাইট চালাতে প্রয়োজনীয় কুকি এবং আপনার অনুমতি সাপেক্ষে বিশ্লেষণ ও বিজ্ঞাপনের কুকি ব্যবহার করি।", "We use essential cookies to run the site and, with your permission, analytics and advertising cookies.")}{" "}
          <Link href={base(lang, "/info/privacy")} className="font-semibold underline">{L(lang, "গোপনীয়তা নীতি", "Privacy policy")}</Link>
        </p>
        <button type="button" onClick={() => decide("essential")} className="rounded border border-slate-300 px-3 py-1.5 font-semibold">{L(lang, "শুধু প্রয়োজনীয়", "Essential only")}</button>
        <button type="button" onClick={() => decide("all")} className="rounded bg-[#D40000] px-3 py-1.5 font-semibold text-white">{L(lang, "সব গ্রহণ", "Accept all")}</button>
      </div>
    </div>
  );
}

/* ---------------- article tools ---------------- */

export function ReadingProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const on = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setP(max > 0 ? Math.min(100, (h.scrollTop / max) * 100) : 0);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return <div aria-hidden="true" className="fixed left-0 top-0 z-50 h-[3px] bg-[#D40000] transition-[width]" style={{ width: `${p}%` }} />;
}

export function ArticleTools({ lang, id, text }: { lang: Lang; id: number; text: string }) {
  const { prefs, set } = usePrefs();
  const { reader, toggle, signedIn } = useReader();
  const [speaking, setSpeaking] = useState(false);
  const [msg, setMsg] = useState("");
  const saved = !!reader?.bookmarks.includes(id);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  const speak = () => {
    const s = window.speechSynthesis;
    if (!s) return setMsg(L(lang, "এই ব্রাউজারে শোনার সুবিধা নেই।", "Listening is not supported in this browser."));
    if (speaking) {
      s.cancel();
      setSpeaking(false);
      return;
    }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === "bn" ? "bn-BD" : "en-GB";
    const v = s.getVoices().find((x) => x.lang.startsWith(lang === "bn" ? "bn" : "en"));
    if (v) u.voice = v;
    else if (lang === "bn") setMsg(L(lang, "বাংলা ভয়েস পাওয়া যায়নি; ডিভাইসের ভয়েস ব্যবহার হচ্ছে।", ""));
    u.onend = () => setSpeaking(false);
    s.speak(u);
    setSpeaking(true);
  };
  const b = "flex h-9 items-center gap-1.5 rounded-full border border-slate-300 px-3 text-sm hover:border-slate-900";
  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      <button type="button" onClick={speak} aria-pressed={speaking} className={b}>{speaking ? <Square size={14} /> : <Volume2 size={15} />}{speaking ? L(lang, "থামান", "Stop") : L(lang, "শুনুন", "Listen")}</button>
      <div className="flex h-9 items-center rounded-full border border-slate-300 text-sm" role="group" aria-label={L(lang, "লেখার আকার", "Text size")}>
        <button type="button" onClick={() => set({ font: Math.max(-1, prefs.font - 1) })} aria-label={L(lang, "লেখা ছোট", "Smaller text")} className="grid h-9 w-9 place-items-center"><Minus size={14} /></button>
        <span aria-hidden="true" className="px-0.5">অ</span>
        <button type="button" onClick={() => set({ font: Math.min(4, prefs.font + 1) })} aria-label={L(lang, "লেখা বড়", "Larger text")} className="grid h-9 w-9 place-items-center"><Plus size={14} /></button>
      </div>
      <button
        type="button"
        onClick={() => {
          if (!signedIn) return setMsg(L(lang, "সংরক্ষণ করতে লগইন করুন।", "Log in to save stories."));
          toggle("bookmarks", id);
        }}
        aria-pressed={saved}
        className={b}
      >
        {saved ? <BookmarkCheck size={15} className="text-[#D40000]" /> : <Bookmark size={15} />}{saved ? L(lang, "সংরক্ষিত", "Saved") : L(lang, "সংরক্ষণ", "Save")}
      </button>
      <button type="button" onClick={() => window.print()} className={b}><Printer size={15} />{L(lang, "প্রিন্ট", "Print")}</button>
      {msg && <span role="status" className="text-sm text-slate-600">{msg} {!signedIn && <Link href={base(lang, "/account")} className="font-semibold text-[#B00000] underline">{L(lang, "লগইন", "Log in")}</Link>}</span>}
    </div>
  );
}

const REACTIONS = [
  { k: "like", e: "👍", bn: "ভালো লাগা", en: "Like" },
  { k: "love", e: "❤️", bn: "ভালোবাসা", en: "Love" },
  { k: "wow", e: "😮", bn: "বিস্ময়", en: "Wow" },
  { k: "sad", e: "😢", bn: "দুঃখ", en: "Sad" },
  { k: "angry", e: "😠", bn: "রাগ", en: "Angry" },
];

/** Reactions are counted locally in this demo; the API version aggregates them per story. */
export function Reactions({ lang, id }: { lang: Lang; id: number }) {
  const seed = useMemo(() => REACTIONS.map((_, i) => ((id * (i + 3)) % 97) + (i === 0 ? 120 : 8)), [id]);
  const [mine, setMine] = useState<string | null>(null);
  useEffect(() => {
    try {
      setMine(localStorage.getItem(`tn:react:${id}`));
    } catch {
      /* ignore */
    }
  }, [id]);
  const counts = REACTIONS.map((r, i) => seed[i] + (mine === r.k ? 1 : 0));
  const total = counts.reduce((a, b) => a + b, 0);
  return (
    <section className="rounded border border-slate-200 p-4 print:hidden" aria-label={L(lang, "প্রতিক্রিয়া", "Reactions")}>
      <h2 className="mb-3 font-bold">{L(lang, "লেখাটি পড়ে আপনার অনুভূতি", "How did this story make you feel?")}</h2>
      <div className="flex flex-wrap gap-2">
        {REACTIONS.map((r, i) => (
          <button
            key={r.k}
            type="button"
            aria-pressed={mine === r.k}
            onClick={() => {
              const v = mine === r.k ? null : r.k;
              setMine(v);
              try {
                if (v) localStorage.setItem(`tn:react:${id}`, v);
                else localStorage.removeItem(`tn:react:${id}`);
              } catch {
                /* ignore */
              }
            }}
            className={`flex min-w-[5.5rem] flex-col items-center rounded border px-3 py-2 text-sm ${mine === r.k ? "border-[#D40000] bg-[#FCEBEB]" : "border-slate-200 hover:border-slate-400"}`}
          >
            <span className="text-2xl" aria-hidden="true">{r.e}</span>
            <span>{lang === "bn" ? r.bn : r.en}</span>
            <span className="text-xs text-slate-500">{bnNum(lang, Math.round((counts[i] / total) * 100))}%</span>
          </button>
        ))}
      </div>
    </section>
  );
}

export function SocialIcon({ name, className }: { name: "facebook" | "youtube" | "x" | "instagram" | "linkedin" | "whatsapp" | "telegram" | "tiktok"; className?: string }) {
  const map = { facebook: ["f", "#1877F2"], youtube: ["▶", "#FF0000"], x: ["𝕏", "#000"], instagram: ["◎", "#C13584"], linkedin: ["in", "#0A66C2"], whatsapp: ["✆", "#25D366"], telegram: ["✈", "#229ED9"], tiktok: ["♪", "#111"] } as const;
  const [g, c] = map[name];
  return <span aria-hidden="true" className={`grid h-9 w-9 place-items-center rounded-full text-[0.95rem] font-bold text-white ${className ?? ""}`} style={{ background: c }}>{g}</span>;
}

/** Round share buttons used under the headline and at the end of the story. */
export function ShareIcons({ lang, title, path }: { lang: Lang; title: string; path: string }) {
  const [copied, setCopied] = useState(false);
  const url = `https://truenews.press${path}`;
  const enc = encodeURIComponent;
  const links = [
    { n: "facebook" as const, label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}` },
    { n: "whatsapp" as const, label: "WhatsApp", href: `https://wa.me/?text=${enc(`${title} ${url}`)}` },
    { n: "x" as const, label: "X", href: `https://x.com/intent/post?url=${enc(url)}&text=${enc(title)}` },
    { n: "linkedin" as const, label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}` },
    { n: "telegram" as const, label: "Telegram", href: `https://t.me/share/url?url=${enc(url)}&text=${enc(title)}` },
  ];
  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden" aria-label={L(lang, "শেয়ার করুন", "Share")}>
      {links.map((l) => (
        <a key={l.n} href={l.href} target="_blank" rel="noopener noreferrer" aria-label={`${L(lang, "শেয়ার", "Share on")} ${l.label}`} className="transition hover:scale-110"><SocialIcon name={l.n} /></a>
      ))}
      <button
        type="button"
        onClick={() => navigator.clipboard?.writeText(url).then(() => setCopied(true))}
        aria-label={L(lang, "লিংক কপি", "Copy link")}
        className="grid h-9 min-w-9 place-items-center rounded-full border border-slate-300 px-2 text-xs font-semibold hover:border-slate-900"
      >
        {copied ? L(lang, "কপি হয়েছে", "Copied") : "🔗"}
      </button>
    </div>
  );
}

/* ---------------- article: history and paywall ---------------- */

export function HistoryRecorder({ id }: { id: number }) {
  useEffect(() => {
    import("@/lib/reader").then((m) => m.recordHistory(id));
  }, [id]);
  return null;
}

/** Metered paywall for premium stories. The full text stays in the HTML for search engines (isAccessibleForFree=false). */
export function Paywall({ lang, id, children }: { lang: Lang; id: number; children: ReactNode }) {
  const { reader, ready } = useReader();
  const [state, setState] = useState<{ s: "checking" | "open" | "metered" | "blocked"; used: number }>({ s: "checking", used: 0 });
  useEffect(() => {
    if (!ready) return;
    let paywallOn = true;
    try {
      paywallOn = JSON.parse(localStorage.getItem("tn:settings") ?? "{}")?.features?.paywall !== false;
    } catch {
      /* ignore */
    }
    if (!paywallOn || (reader && reader.plan && reader.plan !== "plan-free")) return setState({ s: "open", used: 0 });
    import("@/lib/reader").then(({ meterRead }) => {
      const m = meterRead(id);
      setState({ s: m.allowed ? "metered" : "blocked", used: m.used });
    });
  }, [ready, reader, id]);
  if (state.s === "blocked")
    return (
      <div className="relative">
        <div aria-hidden="true" className="paywalled pointer-events-none max-h-40 select-none overflow-hidden [mask-image:linear-gradient(to_bottom,black,transparent)]">{children}</div>
        <div className="rounded border-2 border-[#D40000] bg-white p-5 text-center">
          <div className="text-lg font-bold">⭐ {L(lang, "এটি প্রিমিয়াম প্রতিবেদন", "This is a premium story")}</div>
          <div className="mt-1 text-sm text-slate-600">{L(lang, `এই মাসের ${bnNum(lang, 3)}টি ফ্রি প্রিমিয়াম লেখা পড়া শেষ। সদস্য হলে সীমাহীন পড়ুন, বিজ্ঞাপন ছাড়া।`, "You've read your 3 free premium stories this month. Members read without limits and without ads.")}</div>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <Link href={base(lang, "/membership")} className="rounded bg-[#D40000] px-4 py-2 font-semibold text-white">{L(lang, "সদস্য হোন — ৯৯ টাকা/মাস", "Join — ৳99/month")}</Link>
            <Link href={base(lang, "/account")} className="rounded border border-slate-300 px-4 py-2 font-semibold">{L(lang, "লগইন", "Log in")}</Link>
          </div>
        </div>
      </div>
    );
  return (
    <div className="paywalled">
      {children}
      {state.s === "metered" && (
        <p className="mt-2 rounded bg-amber-50 p-3 text-sm text-amber-900">
          ⭐ {L(lang, `প্রিমিয়াম লেখা: এই মাসে ${bnNum(lang, state.used)}/${bnNum(lang, 3)}টি ফ্রি পড়েছেন।`, `Premium story: ${state.used} of 3 free this month.`)}{" "}
          <Link href={base(lang, "/membership")} className="font-semibold underline">{L(lang, "সদস্য হোন", "Become a member")}</Link>
        </p>
      )}
    </div>
  );
}

/** Follow a section, district, author or topic (saved to the reader profile; drives the personal feed and alerts). */
export function FollowButton({ lang, value, label }: { lang: Lang; value: string; label: string }) {
  const { reader, toggle, signedIn, ready } = useReader();
  const on = !!reader?.follows.includes(value);
  if (!ready) return null;
  if (!signedIn)
    return <Link href={base(lang, "/account")} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-300 px-3 text-sm font-semibold hover:border-slate-900">＋ {L(lang, `${label} অনুসরণ করুন`, `Follow ${label}`)}</Link>;
  return (
    <button type="button" aria-pressed={on} onClick={() => toggle("follows", value)} className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold ${on ? "bg-[#D40000] text-white" : "border border-slate-300 hover:border-slate-900"}`}>
      {on ? "✓" : "＋"} {on ? L(lang, "অনুসরণ করছেন", "Following") : L(lang, `${label} অনুসরণ করুন`, `Follow ${label}`)}
    </button>
  );
}
