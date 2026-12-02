"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { bongabdo, fmtDate, hijri, otherEditionPath, t, type Lang } from "@/lib/i18n";
import { data, useCollection } from "@/lib/store/client";

/** Date line: Gregorian, Bangla calendar and Hijri dates, rendered on the client so it never goes stale. */
export function DateLine({ lang }: { lang: Lang }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  if (!now) return <span className="inline-block h-4" aria-hidden="true" />;
  return (
    <span>
      {fmtDate(lang, now)} · {bongabdo(lang, now)} · {hijri(lang, now)}
    </span>
  );
}

export function LangSwitch({ lang }: { lang: Lang }) {
  const pathname = usePathname() || "/";
  const target = otherEditionPath(lang, pathname);
  return (
    <Link
      href={target}
      hrefLang={lang === "bn" ? "en" : "bn"}
      lang={lang === "bn" ? "en" : "bn"}
      className="rounded border border-white/40 px-2.5 py-1 text-sm font-semibold hover:bg-white/10"
    >
      {lang === "bn" ? "English" : "বাংলা"}
    </Link>
  );
}

/** Breaking ticker with a visible pause control (WCAG 2.2.2). */
export function Ticker({ lang, items: fallback }: { lang: Lang; items: { title: string; href: string }[] }) {
  const [paused, setPaused] = useState(false);
  const d = t(lang);
  // Scrolls managed in Admin → Desk → Scrolls replace the automatic list when there are any.
  const { rows } = useCollection("scrolls");
  const [off, setOff] = useState(false);
  useEffect(() => {
    try {
      setOff(JSON.parse(localStorage.getItem("tn:settings") ?? "{}")?.features?.ticker === false);
    } catch {
      /* ignore */
    }
  }, []);
  const now = new Date().toISOString().slice(0, 16);
  const managed = (rows ?? [])
    .filter((x) => x.status === "Active" && (x.edition === "Both" || x.edition === (lang === "bn" ? "Bangla" : "English")) && (!x.startsAt || String(x.startsAt) <= now) && (!x.expiresAt || String(x.expiresAt) >= now))
    .sort((a, b) => Number(a.order ?? 99) - Number(b.order ?? 99))
    .map((x) => ({ title: String(x.text), href: String(x.link || (lang === "bn" ? "/latest" : "/en/latest")), breaking: x.type === "Breaking" }));
  const items: { title: string; href: string; breaking?: boolean }[] = managed.length ? managed : fallback;
  if (off) return null;
  return (
    <div className="flex items-stretch overflow-hidden rounded border border-line bg-white">
      <span className="flex shrink-0 items-center bg-brand px-3 text-sm font-bold text-white">{d.breaking}</span>
      <div className="relative min-w-0 flex-1 overflow-hidden">
        <div className={`ticker-track flex w-max gap-10 whitespace-nowrap py-2 pl-4 text-sm ${paused ? "paused" : ""}`}>
          {[...items, ...items].map((it, i) => (
            <Link key={i} href={it.href} className="hover:text-brand-ink" tabIndex={i >= items.length ? -1 : 0} aria-hidden={i >= items.length}>
              <span className="mr-2 text-brand">●</span>
              <span className={it.breaking ? "font-semibold text-brand-ink" : undefined}>{it.title}</span>
            </Link>
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        className="shrink-0 border-l border-line px-3 text-sm font-medium hover:bg-wash"
      >
        {paused ? d.play : d.pause}
      </button>
    </div>
  );
}

export function ShareBar({ lang, title, path }: { lang: Lang; title: string; path: string }) {
  const [copied, setCopied] = useState(false);
  const url = `https://truenews.press${path}`;
  const enc = encodeURIComponent;
  const d = t(lang);
  const links = [
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}` },
    { name: "WhatsApp", href: `https://wa.me/?text=${enc(`${title} ${url}`)}` },
    { name: "Messenger", href: `https://www.facebook.com/dialog/send?link=${enc(url)}&redirect_uri=${enc(url)}` },
    { name: "Telegram", href: `https://t.me/share/url?url=${enc(url)}&text=${enc(title)}` },
    { name: "X", href: `https://x.com/intent/post?url=${enc(url)}&text=${enc(title)}` },
  ];
  return (
    <div className="flex flex-wrap items-center gap-2" aria-label={d.share}>
      <span className="text-sm font-semibold">{d.share}:</span>
      {links.map((l) => (
        <a key={l.name} href={l.href} target="_blank" rel="noopener noreferrer" className="rounded border border-line px-2.5 py-1 text-sm hover:border-ink">
          {l.name}
        </a>
      ))}
      <button
        type="button"
        className="rounded border border-line px-2.5 py-1 text-sm hover:border-ink"
        onClick={() => {
          navigator.clipboard?.writeText(url).then(() => setCopied(true), () => setCopied(false));
        }}
      >
        {copied ? d.copied : d.copyLink}
      </button>
    </div>
  );
}

type SearchItem = { title: string; summary: string; href: string; section: string; district: string; author: string; date: string; tags: string };

export function SearchClient({ lang, items, initial, aliases = {} }: { lang: Lang; items: SearchItem[]; initial: string; aliases?: Record<string, string> }) {
  const [q, setQ] = useState(initial);
  // The page is pre-rendered, so pick up ?q= (e.g. from tag links) in the browser.
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("q");
    if (fromUrl) setQ(fromUrl);
  }, []);
  const d = t(lang);
  // NFC normalisation and digit folding keep Bangla and English digits interchangeable.
  const norm = (s: string) => s.normalize("NFC").toLowerCase().replace(/[০-৯]/g, (c) => String("০১২৩৪৫৬৭৮৯".indexOf(c)));
  const results = useMemo(() => {
    const n = norm(q.trim());
    if (!n) return items;
    // Phonetic search: romanised words ("dhaka", "nirbachon") also match their Bangla spelling.
    const alt = /[a-z]/.test(n) ? n.split(/\s+/).map((w) => aliases[w] ?? w).join(" ") : n;
    return items.filter((i) => {
      const hay = norm([i.title, i.summary, i.section, i.district, i.author, i.tags].join(" "));
      return hay.includes(n) || (alt !== n && hay.includes(alt));
    });
  }, [q, items, aliases]);
  return (
    <div>
      <label htmlFor="site-search" className="sr-only">{d.search}</label>
      <input
        id="site-search"
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={d.searchPlaceholder}
        className="w-full rounded border border-slate-300 px-4 py-3 text-lg focus:border-[#D40000] focus:outline-none"
      />
      <p className="mt-2 text-sm text-muted" aria-live="polite">{results.length}</p>
      <ul className="mt-2 divide-y divide-line">
        {results.map((r) => (
          <li key={r.href} className="py-3">
            <Link href={r.href} className="font-semibold hover:text-brand-ink">{highlight(r.title, q)}</Link>
            <p className="text-sm text-muted">{r.summary}</p>
            <p className="mt-1 text-xs text-muted">{r.section} · {r.district} · {r.author} · {r.date}</p>
          </li>
        ))}
        {results.length === 0 && <li className="py-6 text-muted">{d.noResults}</li>}
      </ul>
    </div>
  );
}

function highlight(text: string, q: string) {
  const needle = q.trim();
  const idx = needle ? text.toLowerCase().indexOf(needle.toLowerCase()) : -1;
  if (idx < 0) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark>{text.slice(idx, idx + needle.length)}</mark>
      {text.slice(idx + needle.length)}
    </>
  );
}

const F = {
  bn: {
    name: "নাম (ঐচ্ছিক)", phone: "ফোন বা ইমেইল", district: "জেলা", headline: "সংক্ষেপে কী ঘটেছে", details: "বিস্তারিত", files: "ছবি বা ভিডিও (ঐচ্ছিক)",
    consent: "আমি নিশ্চিত করছি যে ছবি/ভিডিওটি আমার তোলা অথবা প্রকাশের অনুমতি আছে, এবং ট্রু নিউজ তা যাচাই করে প্রকাশ করতে পারে।",
    notConfidential: "এই ফর্মটি গোপন তথ্য পাঠানোর নিরাপদ মাধ্যম নয়। সংবেদনশীল তথ্যের জন্য আমাদের গোপন যোগাযোগ পাতা দেখুন।",
    thanks: "ধন্যবাদ। আপনার তথ্য ডেস্কে পৌঁছেছে। প্রকাশের আগে আমরা তা যাচাই করব। রেফারেন্স:",
    type: "অভিযোগের ধরন", url: "সংশ্লিষ্ট লেখার লিংক", types: ["তথ্যগত ভুল", "জবাব দেওয়ার অধিকার", "কপিরাইট", "গোপনীয়তা", "বিজ্ঞাপন", "অন্যান্য"],
    cthanks: "আপনার অভিযোগ গৃহীত হয়েছে। ৪৮ ঘণ্টার মধ্যে আমরা যোগাযোগ করব। রেফারেন্স:",
  },
  en: {
    name: "Name (optional)", phone: "Phone or email", district: "District", headline: "What happened, in one line", details: "Details", files: "Photos or video (optional)",
    consent: "I confirm I took these photos/videos or have permission to share them, and True News may verify and publish them.",
    notConfidential: "This form is not a secure channel for confidential information. See our confidential contact page for sensitive tips.",
    thanks: "Thank you. Your tip has reached the desk. We verify everything before publishing. Reference:",
    type: "Type of complaint", url: "Link to the story", types: ["Factual error", "Right of reply", "Copyright", "Privacy", "Advertising", "Other"],
    cthanks: "Your complaint has been received. We will reply within 48 hours. Reference:",
  },
};

const field = "mt-1 w-full rounded border border-line px-3 py-2 focus:border-ink focus:outline-none";

export function SendNewsForm({ lang, districts }: { lang: Lang; districts: { slug: string; name: string }[] }) {
  const f = F[lang];
  const [ref, setRef] = useState<string | null>(null);
  if (ref) return <p role="status" className="rounded border border-emerald-700 bg-emerald-50 p-4">{f.thanks} <b className="font-mono">{ref}</b></p>;
  return (
    <form
      className="grid gap-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const r = `TN-TIP-${Math.floor(100000 + Math.random() * 899999)}`;
        const v = (id: string) => (document.getElementById(id) as HTMLInputElement | null)?.value ?? "";
        const files = (document.getElementById("tip-files") as HTMLInputElement | null)?.files?.length ?? 0;
        const dist = districts.find((d) => d.slug === v("tip-district"))?.name ?? "";
        // Lands in Admin → Reader submissions. Files would go to quarantine for a malware scan first.
        await data.create("submissions", { ref: r, district: dist, summary: v("tip-headline"), files, scan: files ? "Quarantined" : "Clean", consent: true, status: "New", details: `${v("tip-details")}\n\nFrom: ${v("tip-name") || "anonymous"} (${v("tip-contact")})` });
        setRef(r);
      }}
    >
      <p className="rounded bg-wash p-3 text-sm text-muted">{f.notConfidential}</p>
      <label>{f.name}<input id="tip-name" className={field} /></label>
      <label>{f.phone}<input id="tip-contact" required className={field} /></label>
      <label>{f.district}
        <select id="tip-district" className={field} defaultValue="">
          <option value="" disabled>—</option>
          {districts.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
        </select>
      </label>
      <label>{f.headline}<input id="tip-headline" required className={field} /></label>
      <label>{f.details}<textarea id="tip-details" rows={5} required className={field} /></label>
      <label>{f.files}<input id="tip-files" type="file" multiple accept="image/*,video/*" className={field} /></label>
      <label className="flex gap-2 text-sm"><input id="tip-consent" type="checkbox" required className="mt-1" />{f.consent}</label>
      <button className="justify-self-start rounded bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-ink">{t(lang).submit}</button>
    </form>
  );
}

export function ComplaintForm({ lang }: { lang: Lang }) {
  const f = F[lang];
  const [ref, setRef] = useState<string | null>(null);
  if (ref) return <p role="status" className="rounded border border-emerald-700 bg-emerald-50 p-4">{f.cthanks} <b className="font-mono">{ref}</b></p>;
  return (
    <form
      className="grid gap-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const r = `TN-C-2026-${Math.floor(1000 + Math.random() * 8999)}`;
        const v = (id: string) => (document.getElementById(id) as HTMLInputElement | null)?.value ?? "";
        const kinds = ["Factual error", "Right of reply", "Copyright", "Privacy", "Advertising", "Other"];
        const now = new Date();
        const story = new URLSearchParams(window.location.search).get("article");
        // Lands in Admin → Complaints with a 48-hour reply deadline.
        await data.create("complaints", { ref: r, kind: kinds[f.types.indexOf(v("c-type"))] ?? "Other", story: story ? `#${story}` : v("c-url"), received: now.toISOString().slice(0, 16), due: new Date(now.getTime() + 48 * 3600000).toISOString().slice(0, 16), status: "New", priority: "Normal", details: `${v("c-details")}\n\nContact: ${v("c-contact")}` });
        setRef(r);
      }}
    >
      <label>{f.type}
        <select id="c-type" className={field}>{f.types.map((x) => <option key={x}>{x}</option>)}</select>
      </label>
      <label>{f.url}<input id="c-url" type="url" className={field} placeholder="https://truenews.press/..." /></label>
      <label>{f.phone}<input id="c-contact" required className={field} /></label>
      <label>{f.details}<textarea id="c-details" rows={5} required className={field} /></label>
      <button className="justify-self-start rounded bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-ink">{t(lang).submit}</button>
    </form>
  );
}
