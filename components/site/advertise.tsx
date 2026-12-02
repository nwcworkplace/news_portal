"use client";

// Self-serve ad booking: advertisers choose formats, dates and budget, write
// (or AI-suggest) their ad, and the booking flows into Ads → Campaigns as
// "Pending approval". Creatives are checked automatically by the ad rules.
import Link from "next/link";
import { useMemo, useState } from "react";
import { aiText } from "@/lib/ai/client";
import { AD_FORMATS, AD_PAGES } from "@/lib/store/r-ads";
import { data, useCollection } from "@/lib/store/client";
import type { Lang } from "@/lib/i18n";

const L = (lang: Lang, bn: string, en: string) => (lang === "bn" ? bn : en);
const inp = "w-full rounded border border-slate-300 bg-white px-3 py-2 text-[0.95rem] focus:border-[#D40000] focus:outline-none";
const FORMAT_BN: Record<string, string> = { Leaderboard: "লিডারবোর্ড (৭২৮×৯০)", Billboard: "বিলবোর্ড (৯৭০×২৫০)", Box: "বক্স (৩০০×২৫০)", "Half page": "হাফ পেজ (৩০০×৬০০)", Native: "নেটিভ (খবরের মাঝে)" };

export function AdvertiseBooking({ lang }: { lang: Lang }) {
  const placements = useCollection("ad-placements");
  const [formats, setFormats] = useState<string[]>(["Box"]);
  const [pages, setPages] = useState<string[]>(["Homepage", "Article"]);
  const today = new Date().toISOString().slice(0, 10);
  const [start, setStart] = useState(today);
  const [end, setEnd] = useState(new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10));
  const [budget, setBudget] = useState(50000);
  const [ad, setAd] = useState({ headline: "", body: "", cta: L(lang, "বিস্তারিত", "Learn more"), url: "https://", color: "#1D4ED8" });
  const [who, setWho] = useState({ company: "", name: "", email: "", phone: "" });
  const [brief, setBrief] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState("");
  const cpm = useMemo(() => {
    const list = (placements.rows ?? []).filter((p) => formats.includes(String(p.format)) && pages.includes(String(p.page)));
    return list.length ? Math.round(list.reduce((n, p) => n + Number(p.floor ?? 0), 0) / list.length) : 150;
  }, [placements.rows, formats, pages]);
  const imps = Math.round((budget / cpm) * 1000);
  const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  if (done)
    return (
      <div className="rounded border-2 border-green-600 p-6">
        <p className="text-xl font-bold">✅ {L(lang, "বুকিং জমা হয়েছে", "Booking received")}</p>
        <p className="mt-2">{L(lang, `রেফারেন্স: ${done}। আমাদের দল ২৪ ঘণ্টার মধ্যে অনুমোদন করবে; বিজ্ঞাপনের লেখা ও লিংক স্বয়ংক্রিয়ভাবে যাচাই হচ্ছে। অনুমোদনের পর ইনভয়েস ইমেইলে যাবে।`, `Reference ${done}. Our team approves bookings within 24 hours; your ad text and link are checked automatically. The invoice is emailed after approval.`)}</p>
      </div>
    );

  return (
    <form
      className="grid gap-6 lg:grid-cols-[1fr_22rem]"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!who.company || !who.email) return setMsg(L(lang, "প্রতিষ্ঠান ও ইমেইল দিন।", "Add your company and email."));
        if (!ad.headline) return setMsg(L(lang, "বিজ্ঞাপনের শিরোনাম দিন।", "Add a headline for your ad."));
        setBusy(true);
        const adv = await data.create("advertisers", { name: who.company, industry: "", contact: who.name, email: who.email, phone: who.phone, manager: "Unassigned", balance: 0, status: "Prospect" });
        const cmp = await data.create("ad-campaigns", { name: `${who.company} — self-serve`, advertiser: adv.id, priority: "Standard", formats, pages, start, end, budget, cpm, goal: imps, delivered: 0, clicks: 0, spend: 0, pacing: "Even", freqCap: 5, targeting: [lang === "bn" ? "Bangla edition" : "English edition"], brandSafe: true, autoOptimise: true, status: "Pending approval" });
        for (const f of formats) await data.create("ad-creatives", { name: `${who.company} ${f}`, campaign: cmp.id, format: f, ...ad, imageRef: "", aiGenerated: false, safety: "Not checked", weight: 1, impressions: 0, clicks: 0, status: "Pending review" });
        await data.create("crm-leads", { company: who.company, contact: who.name || who.email, source: "Self-serve booking", stage: "Proposal sent", value: budget, owner: "Ad manager", next: "Approve booking", score: 80 });
        setDone(`TN-AD-${cmp.id.slice(-6).toUpperCase()}`);
        setBusy(false);
      }}
    >
      <div className="grid gap-5">
        <section className="rounded border border-slate-200 p-4">
          <h2 className="mb-3 font-bold">1. {L(lang, "কোথায় দেখাবেন", "Where your ad shows")}</h2>
          <div className="flex flex-wrap gap-2">{AD_FORMATS.map((f) => <button key={f} type="button" onClick={() => setFormats(toggle(formats, f))} className={`rounded-full border px-3 py-1.5 text-sm ${formats.includes(f) ? "border-[#D40000] bg-[#FCEBEB] text-[#B00000]" : "border-slate-300"}`}>{lang === "bn" ? FORMAT_BN[f] : f}</button>)}</div>
          <div className="mt-3 flex flex-wrap gap-2">{AD_PAGES.map((p) => <label key={p} className="flex items-center gap-1.5 text-sm"><input type="checkbox" checked={pages.includes(p)} onChange={() => setPages(toggle(pages, p))} />{p}</label>)}</div>
        </section>
        <section className="rounded border border-slate-200 p-4">
          <h2 className="mb-3 font-bold">2. {L(lang, "সময় ও বাজেট", "Dates and budget")}</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="grid gap-1 text-sm">{L(lang, "শুরু", "Start")}<input type="date" className={inp} value={start} min={today} onChange={(e) => setStart(e.target.value)} /></label>
            <label className="grid gap-1 text-sm">{L(lang, "শেষ", "End")}<input type="date" className={inp} value={end} min={start} onChange={(e) => setEnd(e.target.value)} /></label>
            <label className="grid gap-1 text-sm">{L(lang, "বাজেট (৳)", "Budget (৳)")}<input type="number" min={5000} step={1000} className={inp} value={budget} onChange={(e) => setBudget(Number(e.target.value))} /></label>
          </div>
        </section>
        <section className="rounded border border-slate-200 p-4">
          <h2 className="mb-3 font-bold">3. {L(lang, "আপনার বিজ্ঞাপন", "Your ad")}</h2>
          <div className="mb-3 flex gap-2">
            <input className={inp} value={brief} onChange={(e) => setBrief(e.target.value)} placeholder={L(lang, "পণ্য বা অফার লিখুন, এআই লেখা প্রস্তাব করবে", "Describe your product or offer and AI will suggest copy")} />
            <button type="button" disabled={busy || brief.length < 6} onClick={async () => { setBusy(true); setMsg(""); try { const r = await aiText("ad_copy", { language: lang, text: brief }); const v = r.output.variants[0]; setAd({ ...ad, headline: v.headline, body: v.body, cta: v.cta }); } catch { setMsg(L(lang, "এআই প্রস্তাব এখন পাওয়া যাচ্ছে না; নিজে লিখুন।", "AI suggestions are unavailable right now; write your own.")); } setBusy(false); }} className="shrink-0 rounded bg-violet-600 px-3 text-sm font-semibold text-white disabled:opacity-50">✦ {L(lang, "এআই", "AI")}</button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm sm:col-span-2">{L(lang, "শিরোনাম (৪০ অক্ষরের মধ্যে)", "Headline (under 40 characters)")}<input className={inp} maxLength={60} value={ad.headline} onChange={(e) => setAd({ ...ad, headline: e.target.value })} /></label>
            <label className="grid gap-1 text-sm sm:col-span-2">{L(lang, "বিবরণ", "Text")}<input className={inp} maxLength={100} value={ad.body} onChange={(e) => setAd({ ...ad, body: e.target.value })} /></label>
            <label className="grid gap-1 text-sm">{L(lang, "বোতাম", "Button")}<input className={inp} value={ad.cta} onChange={(e) => setAd({ ...ad, cta: e.target.value })} /></label>
            <label className="grid gap-1 text-sm">{L(lang, "লিংক (https://)", "Link (https://)")}<input type="url" className={inp} value={ad.url} onChange={(e) => setAd({ ...ad, url: e.target.value })} /></label>
            <label className="grid gap-1 text-sm">{L(lang, "রং", "Colour")}<input type="color" className="h-10 w-20 rounded border border-slate-300" value={ad.color} onChange={(e) => setAd({ ...ad, color: e.target.value })} /></label>
          </div>
        </section>
        <section className="rounded border border-slate-200 p-4">
          <h2 className="mb-3 font-bold">4. {L(lang, "যোগাযোগ", "Contact")}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <input className={inp} required placeholder={L(lang, "প্রতিষ্ঠানের নাম", "Company")} value={who.company} onChange={(e) => setWho({ ...who, company: e.target.value })} />
            <input className={inp} placeholder={L(lang, "আপনার নাম", "Your name")} value={who.name} onChange={(e) => setWho({ ...who, name: e.target.value })} />
            <input className={inp} required type="email" placeholder="email@company.com" value={who.email} onChange={(e) => setWho({ ...who, email: e.target.value })} />
            <input className={inp} placeholder={L(lang, "মোবাইল", "Mobile")} value={who.phone} onChange={(e) => setWho({ ...who, phone: e.target.value })} />
          </div>
        </section>
      </div>
      <aside className="grid h-fit gap-4 rounded border border-slate-200 bg-slate-50 p-4 lg:sticky lg:top-16">
        <p className="text-sm font-semibold">{L(lang, "প্রিভিউ", "Preview")}</p>
        <div className="flex min-h-[8rem] flex-col justify-between rounded p-4 text-white" style={{ background: `linear-gradient(135deg, ${ad.color}, #0f172a)` }} data-keep-colour>
          <span className="text-[0.6rem] uppercase opacity-70">{L(lang, "বিজ্ঞাপন", "Ad")}</span>
          <span className="font-bold">{ad.headline || L(lang, "আপনার শিরোনাম", "Your headline")}</span>
          <span className="text-sm opacity-85">{ad.body}</span>
          <span className="mt-2 self-start rounded bg-white px-3 py-1 text-sm font-semibold text-slate-900">{ad.cta}</span>
        </div>
        <dl className="grid grid-cols-2 gap-1 text-sm">
          <dt className="text-slate-500">CPM</dt><dd className="text-right">৳{cpm}</dd>
          <dt className="text-slate-500">{L(lang, "আনুমানিক ইমপ্রেশন", "Est. impressions")}</dt><dd className="text-right font-bold">{imps.toLocaleString("en-IN")}</dd>
          <dt className="text-slate-500">{L(lang, "ভ্যাট (১৫%)", "VAT (15%)")}</dt><dd className="text-right">৳{Math.round(budget * 0.15).toLocaleString("en-IN")}</dd>
        </dl>
        {msg && <p role="alert" className="text-sm text-red-700">{msg}</p>}
        <button disabled={busy || !formats.length || !pages.length} className="rounded bg-[#D40000] py-2.5 font-semibold text-white disabled:opacity-50">{L(lang, "বুকিং পাঠান", "Send booking")}</button>
        <p className="text-xs text-slate-500">{L(lang, "সংবেদনশীল খবরের পাশে পেইড বিজ্ঞাপন দেখানো হয় না। রিপোর্ট রিয়েল-টাইমে পাবেন।", "Paid ads never appear next to sensitive stories. You get real-time reports.")} <Link href={lang === "bn" ? "/info/advertise" : "/en/info/advertise"} className="underline">{L(lang, "রেট কার্ড", "Rate card")}</Link></p>
      </aside>
    </form>
  );
}
