"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useCollection } from "@/lib/store/client";
import { useReader } from "@/lib/reader";
import type { Lang } from "@/lib/i18n";
import { AudioPlayer } from "./media";
import { useFeature } from "./live";
import { Field, L, Off, base, bnNum, btnLine, btnRed, inp } from "./services-a";

type Story = { id: number; title: string; summary: string; href: string; section: string; sectionName: string; district?: string; tone: [string, string]; published: string };

/* ================= e-paper ================= */

export function EpaperPage({ lang, stories }: { lang: Lang; stories: Story[] }) {
  const on = useFeature("epaper");
  const { rows } = useCollection("epaper");
  const { reader } = useReader();
  const editions = (rows ?? []).filter((e) => e.status === "Published");
  const [ed, setEd] = useState<string>("");
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const edition = editions.find((e) => e.id === ed) ?? editions[0];
  if (!on) return <Off lang={lang} what={L(lang, "ই-পেপার", "E-paper")} />;
  if (!edition) return <p className="text-slate-500">…</p>;
  const pages = Number(edition.pages) || 8;
  const locked = !!edition.premium && (!reader || reader.plan === "plan-free");
  const per = 5;
  const pageStories = stories.slice(((page - 1) * per) % Math.max(1, stories.length - per), (((page - 1) * per) % Math.max(1, stories.length - per)) + per);
  const names = [L(lang, "প্রথম পাতা", "Front page"), L(lang, "শেষ পাতা", "Back page")];
  return (
    <div className="grid gap-5 lg:grid-cols-[11rem_1fr]">
      <aside className="grid content-start gap-3">
        <Field label={L(lang, "সংস্করণ", "Edition")}>
          <select className={inp} value={edition.id} onChange={(e) => { setEd(e.target.value); setPage(1); }}>
            {editions.map((e) => <option key={e.id} value={e.id}>{bnNum(lang, String(e.editionDate))} · {String(e.region)}{e.premium ? " ⭐" : ""}</option>)}
          </select>
        </Field>
        <div className="grid max-h-[32rem] grid-cols-3 gap-2 overflow-y-auto pr-1 lg:grid-cols-2">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <button key={p} type="button" onClick={() => setPage(p)} aria-label={`${L(lang, "পাতা", "Page")} ${p}`} className={`aspect-[3/4] rounded border bg-white p-1 text-[0.6rem] ${page === p ? "border-[#D40000] ring-2 ring-[#D40000]/30" : "border-slate-200"}`}>
              <span className="block h-2 bg-[#D40000]" /><span className="mt-1 block h-1 bg-slate-300" /><span className="mt-0.5 block h-1 w-2/3 bg-slate-200" /><span className="mt-1 block text-slate-500">{bnNum(lang, p)}</span>
            </button>
          ))}
        </div>
        <a href="#" onClick={(e) => e.preventDefault()} className={`${btnLine} text-center text-sm`}>⬇ PDF</a>
      </aside>
      <section className="min-w-0">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className={btnLine} aria-label={L(lang, "আগের পাতা", "Previous page")}><ChevronLeft size={16} /></button>
          <span className="text-sm">{L(lang, "পাতা", "Page")} {bnNum(lang, page)}/{bnNum(lang, pages)} {page === 1 ? `· ${names[0]}` : page === pages ? `· ${names[1]}` : ""}</span>
          <button type="button" disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className={btnLine} aria-label={L(lang, "পরের পাতা", "Next page")}><ChevronRight size={16} /></button>
          <span className="ml-auto flex gap-1">
            <button type="button" onClick={() => setZoom((z) => Math.max(0.8, z - 0.2))} className={btnLine}>−</button>
            <button type="button" onClick={() => setZoom((z) => Math.min(1.8, z + 0.2))} className={btnLine}>＋</button>
          </span>
        </div>
        {locked ? (
          <div className="rounded border-2 border-[#D40000] p-8 text-center">
            <p className="text-lg font-bold">⭐ {L(lang, "এই আঞ্চলিক সংস্করণ শুধু সদস্যদের জন্য", "This regional edition is for members")}</p>
            <Link href={base(lang, "/membership")} className={`${btnRed} mt-3 inline-block`}>{L(lang, "সদস্য হোন", "Become a member")}</Link>
          </div>
        ) : (
          <div className="overflow-auto rounded border border-slate-300 bg-[#fbfaf6] shadow-inner">
            <article className="origin-top-left p-6" style={{ transform: `scale(${zoom})`, width: `${100 / zoom}%` }}>
              {page === 1 && (
                <header className="mb-3 flex items-end justify-between border-b-4 border-double border-slate-900 pb-2">
                  <span className="rounded-sm bg-[#D40000] px-2 py-1 font-display text-xl font-extrabold leading-none text-white">True News.</span>
                  <span className="text-xs">{bnNum(lang, String(edition.editionDate))} · {String(edition.region)}</span>
                </header>
              )}
              <div className="columns-1 gap-5 sm:columns-2 lg:columns-3 [column-rule:1px_solid_#ddd]">
                {pageStories.map((s, i) => (
                  <div key={s.id} className="mb-4 break-inside-avoid">
                    {i === 0 && <div className="mb-2 aspect-[16/10]" style={{ background: `linear-gradient(135deg, ${s.tone[0]}, ${s.tone[1]})` }} />}
                    <h3 className={`font-bold leading-snug ${i === 0 ? "text-2xl" : "text-lg"}`}><Link href={s.href} className="hover:underline">{s.title}</Link></h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-700">{s.summary} {L(lang, "বিস্তারিত অনলাইনে।", "More online.")}</p>
                  </div>
                ))}
                <div className="mb-4 grid h-28 break-inside-avoid place-items-center border border-dashed border-slate-400 text-xs text-slate-500">{L(lang, "বিজ্ঞাপন", "Advertisement")}</div>
              </div>
            </article>
          </div>
        )}
      </section>
    </div>
  );
}

/* ================= elections ================= */

export function ElectionsPage({ lang }: { lang: Lang }) {
  const { rows } = useCollection("elections");
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const i = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(i);
  }, []);
  const seats = useMemo(() => {
    const by = new Map<string, Record<string, unknown>[]>();
    (rows ?? []).forEach((r) => by.set(String(r.constituency), [...(by.get(String(r.constituency)) ?? []), r]));
    return [...by.entries()].map(([name, cands]) => {
      const sorted = [...cands].sort((a, b) => Number(b.votes) - Number(a.votes));
      const total = sorted.reduce((s, c) => s + Number(c.votes), 0);
      return { name, division: String(sorted[0]?.division ?? ""), cands: sorted, total, reported: Number(sorted[0]?.reported ?? 0), status: String(sorted[0]?.status ?? ""), source: String(sorted[0]?.source ?? "") };
    });
  }, [rows]);
  const tally = new Map<string, number>();
  seats.forEach((s) => s.status === "Official" && tally.set(String(s.cands[0].party), (tally.get(String(s.cands[0].party)) ?? 0) + 1));
  const colours: Record<string, string> = { "Party Alpha": "#2563EB", "Party Beta": "#16A34A", "Party Gamma": "#D97706", Independent: "#64748B" };
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-3 rounded bg-slate-50 p-4">
        <span className="font-bold">{L(lang, "ঘোষিত আসন", "Seats declared")}:</span>
        {[...tally.entries()].map(([p, n]) => <span key={p} className="flex items-center gap-1.5 text-sm"><i className="h-3 w-3 rounded-sm" style={{ background: colours[p] ?? "#999" }} />{p}: <b>{bnNum(lang, n)}</b></span>)}
        <span className="ml-auto text-xs text-slate-500">{L(lang, "স্বয়ংক্রিয় হালনাগাদ প্রতি ৩০ সেকেন্ডে", "Auto-refresh every 30 seconds")} · #{bnNum(lang, tick)}</span>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {seats.map((s) => (
          <section key={s.name} className="rounded border border-slate-200 p-4">
            <div className="flex items-start justify-between gap-2">
              <div><h2 className="font-bold">{s.name}</h2><p className="text-xs text-slate-500">{s.division}</p></div>
              <span className={`rounded px-2 py-0.5 text-xs font-semibold ${s.status === "Official" ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-900"}`}>{s.status === "Official" ? L(lang, "চূড়ান্ত", "Official") : L(lang, "প্রাথমিক", "Preliminary")}</span>
            </div>
            <ul className="mt-3 grid gap-2">
              {s.cands.map((c, i) => (
                <li key={String(c.candidate)} className="text-sm">
                  <div className="flex justify-between"><span>{i === 0 && "🏆 "}{String(c.candidate)} <span className="text-slate-500">({String(c.party)})</span></span><b>{bnNum(lang, Number(c.votes).toLocaleString("en-IN"))}</b></div>
                  <div className="mt-1 h-2 rounded bg-slate-100"><div className="h-2 rounded" style={{ width: `${(Number(c.votes) / Math.max(1, s.total)) * 100}%`, background: colours[String(c.party)] ?? "#999" }} /></div>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-slate-500">{L(lang, "কেন্দ্র", "Centres")} {bnNum(lang, s.reported)}% · {L(lang, "সূত্র", "Source")}: {s.source}</p>
          </section>
        ))}
      </div>
      <p className="mt-4 text-xs text-slate-500">{L(lang, "সব আসন, দল ও প্রার্থী নমুনা। ফলাফল অ্যাডমিন → নির্বাচন থেকে বা লাইসেন্সকৃত ফিড থেকে আসে।", "All seats, parties and candidates are samples. Results come from Admin → Election results or a licensed feed.")}</p>
    </>
  );
}

/* ================= sports ================= */

export function SportsPage({ lang }: { lang: Lang }) {
  const { rows } = useCollection("matches");
  const [tab, setTab] = useState("Live");
  const list = (rows ?? []).filter((m) => tab === "All" || m.status === tab);
  const table = [["Rajshahi Division", 6, 5, 10], ["Dhaka Division", 6, 4, 8], ["Sylhet Division", 6, 3, 6], ["Khulna Division", 6, 3, 6], ["Chattogram Division", 6, 2, 4], ["Barishal Division", 6, 1, 2]] as const;
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <section>
        <div role="tablist" className="mb-3 flex gap-2">
          {[["Live", L(lang, "লাইভ", "Live")], ["Scheduled", L(lang, "আসন্ন", "Upcoming")], ["Finished", L(lang, "ফলাফল", "Results")], ["All", L(lang, "সব", "All")]].map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} type="button" onClick={() => setTab(k)} className={`rounded-full px-4 py-1.5 text-sm font-semibold ${tab === k ? "bg-[#D40000] text-white" : "border border-slate-300"}`}>{l}</button>)}
        </div>
        <ul className="grid gap-3">
          {list.length === 0 && <li className="text-slate-500">{L(lang, "এই মুহূর্তে কোনো খেলা নেই।", "No matches right now.")}</li>}
          {list.map((m) => (
            <li key={m.id} className="rounded border border-slate-200 p-4">
              <p className="flex items-center gap-2 text-xs text-slate-500">{m.status === "Live" && <span className="animate-pulse rounded bg-[#D40000] px-1.5 font-bold text-white motion-reduce:animate-none">LIVE</span>}{String(m.sport)} · {String(m.competition)}</p>
              <h2 className="mt-1 text-lg font-bold">{String(m.title)}</h2>
              <p className="text-[1.05rem]">{String(m.score || "—")}</p>
              <p className="mt-1 text-xs text-slate-500">{String(m.startsAt).replace("T", " ")} · {String(m.source)}</p>
            </li>
          ))}
        </ul>
      </section>
      <aside className="h-fit rounded border border-slate-200 p-4">
        <h2 className="mb-2 font-bold">{L(lang, "পয়েন্ট টেবিল (নমুনা)", "Points table (sample)")}</h2>
        <table className="w-full text-sm">
          <thead><tr className="border-b border-slate-200 text-left text-slate-500"><th className="py-1">{L(lang, "দল", "Team")}</th><th>{L(lang, "ম্যাচ", "P")}</th><th>{L(lang, "জয়", "W")}</th><th>{L(lang, "পয়েন্ট", "Pts")}</th></tr></thead>
          <tbody>{table.map(([t, p, w, pts], i) => <tr key={t} className="border-b border-slate-100"><td className="py-1.5">{bnNum(lang, i + 1)}. {t}</td><td>{bnNum(lang, p)}</td><td>{bnNum(lang, w)}</td><td className="font-bold">{bnNum(lang, pts)}</td></tr>)}</tbody>
        </table>
      </aside>
    </div>
  );
}

/* ================= markets ================= */

export function MarketsPage({ lang }: { lang: Lang }) {
  const { rows } = useCollection("market-rates");
  const [amt, setAmt] = useState(100);
  const [cur, setCur] = useState("");
  const [bhori, setBhori] = useState(1);
  const fx = (rows ?? []).filter((r) => String(r.item).includes("→ BDT"));
  const gold = (rows ?? []).find((r) => String(r.item).startsWith("Gold 22K"));
  const rate = Number((fx.find((r) => r.id === cur) ?? fx[0])?.value ?? 0);
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <section className="overflow-x-auto rounded border border-slate-200">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left"><tr><th className="p-3">{L(lang, "বিষয়", "Item")}</th><th className="p-3 text-right">{L(lang, "মান", "Value")}</th><th className="p-3 text-right">{L(lang, "পরিবর্তন", "Change")}</th><th className="p-3">{L(lang, "সূত্র ও সময়", "Source & time")}</th></tr></thead>
          <tbody>
            {(rows ?? []).map((r) => {
              const ch = Number(r.change ?? 0);
              return (
                <tr key={r.id} className="border-t border-slate-100">
                  <td className="p-3 font-semibold">{String(r.item)}</td>
                  <td className="p-3 text-right">{bnNum(lang, Number(r.value).toLocaleString("en-IN"))} <span className="text-xs text-slate-500">{String(r.unit)}</span></td>
                  <td className={`p-3 text-right ${ch >= 0 ? "text-green-700" : "text-red-700"}`}>{ch >= 0 ? "▲" : "▼"} {bnNum(lang, Math.abs(ch))}%</td>
                  <td className="p-3 text-xs text-slate-500">{String(r.source)} · {String(r.updatedAt).replace("T", " ")}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
      <aside className="grid content-start gap-4">
        <section className="rounded border border-slate-200 p-4">
          <h2 className="font-bold">💱 {L(lang, "মুদ্রা রূপান্তর", "Currency converter")}</h2>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <input type="number" value={amt} min={0} onChange={(e) => setAmt(Number(e.target.value))} className={inp} aria-label={L(lang, "পরিমাণ", "Amount")} />
            <select value={cur} onChange={(e) => setCur(e.target.value)} className={inp} aria-label={L(lang, "মুদ্রা", "Currency")}>{fx.map((r) => <option key={r.id} value={r.id}>{String(r.item).split(" ")[0]}</option>)}</select>
          </div>
          <p className="mt-2 text-xl font-bold">= ৳{bnNum(lang, (amt * rate).toLocaleString("en-IN", { maximumFractionDigits: 2 }))}</p>
        </section>
        {gold && (
          <section className="rounded border border-slate-200 p-4">
            <h2 className="font-bold">🪙 {L(lang, "সোনার দাম হিসাব (২২ ক্যারেট)", "Gold calculator (22K)")}</h2>
            <label className="mt-2 flex items-center gap-2 text-sm"><input type="number" value={bhori} min={0} step={0.5} onChange={(e) => setBhori(Number(e.target.value))} className={`${inp} w-24`} />{L(lang, "ভরি", "bhori")}</label>
            <p className="mt-2 text-xl font-bold">৳{bnNum(lang, (bhori * Number(gold.value)).toLocaleString("en-IN"))}</p>
          </section>
        )}
        <p className="text-xs text-slate-500">{L(lang, "সব মান নমুনা। লাইভ ফিড অ্যাডমিন → ডেটা ফিড থেকে যুক্ত হয়; ফিড বন্ধ হলে শেষ মান ও সময় দেখায়।", "All values are samples. Live feeds plug in via Admin → Data feeds; if a feed fails, the last value and time are shown.")}</p>
      </aside>
    </div>
  );
}

/* ================= education ================= */

export function ResultChecker({ lang }: { lang: Lang }) {
  const [res, setRes] = useState<null | { gpa: string; name: string; roll: string }>(null);
  return (
    <section className="rounded border border-slate-200 p-4">
      <h2 className="font-bold">🎓 {L(lang, "পরীক্ষার ফল দেখুন", "Check exam results")}</h2>
      <form className="mt-3 grid gap-2 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); const roll = String(f.get("roll")); const gpa = (3 + (Number(roll.slice(-2)) % 21) / 10).toFixed(2); setRes({ gpa: Number(gpa) >= 5 ? "5.00" : gpa, name: L(lang, "নমুনা শিক্ষার্থী", "Sample student"), roll }); }}>
        <select name="exam" className={inp} aria-label={L(lang, "পরীক্ষা", "Exam")}><option>SSC</option><option>HSC</option><option>JSC</option></select>
        <select name="board" className={inp} aria-label={L(lang, "বোর্ড", "Board")}>{["Dhaka", "Rajshahi", "Cumilla", "Jashore", "Chattogram", "Barishal", "Sylhet", "Dinajpur", "Mymensingh", "Madrasah", "Technical"].map((b) => <option key={b}>{b}</option>)}</select>
        <select name="year" className={inp} aria-label={L(lang, "বছর", "Year")}>{[2026, 2025, 2024].map((y) => <option key={y}>{y}</option>)}</select>
        <input name="roll" required inputMode="numeric" pattern="\d{6}" placeholder={L(lang, "রোল (৬ সংখ্যা)", "Roll (6 digits)")} className={inp} />
        <button className={`${btnRed} sm:col-span-2`}>{L(lang, "ফল দেখুন", "Get result")}</button>
      </form>
      {res && <p className="mt-3 rounded bg-green-50 p-3 text-sm">{res.name} · {L(lang, "রোল", "Roll")} {bnNum(lang, res.roll)} · <b>GPA {bnNum(lang, res.gpa)}</b> <span className="text-xs text-slate-500">({L(lang, "ডেমো; বোর্ডের অফিশিয়াল ফিড যুক্ত হবে", "demo; the official board feed plugs in here")})</span></p>}
    </section>
  );
}

/* ================= web stories & gallery ================= */

export function StoriesPage({ lang, stories }: { lang: Lang; stories: Story[] }) {
  const { rows } = useCollection("web-stories");
  const [open, setOpen] = useState<number | null>(null);
  const list = (rows ?? []).filter((s) => s.status === "Published");
  return (
    <>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {list.map((s, i) => (
          <li key={s.id}>
            <button type="button" onClick={() => setOpen(i)} className="group relative block aspect-[9/16] w-full overflow-hidden rounded-lg text-left" style={{ background: `linear-gradient(160deg, ${stories[i % stories.length]?.tone[0]}, ${stories[i % stories.length]?.tone[1]})` }}>
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 p-3 pt-10 font-bold text-white group-hover:underline">{String(s.title)}</span>
              <span className="absolute left-2 top-2 rounded bg-black/50 px-1.5 text-xs text-white">{bnNum(lang, Number(s.slides))} {L(lang, "স্লাইড", "slides")}</span>
            </button>
          </li>
        ))}
      </ul>
      {open !== null && list[open] && <StoryViewer lang={lang} title={String(list[open].title)} slides={Number(list[open].slides) || 4} stories={stories} onClose={() => setOpen(null)} />}
    </>
  );
}

function StoryViewer({ lang, title, slides, stories, onClose }: { lang: Lang; title: string; slides: number; stories: Story[]; onClose: () => void }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => (i < slides - 1 ? setI(i + 1) : onClose()), 5000);
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); if (e.key === "ArrowRight") setI((x) => Math.min(slides - 1, x + 1)); if (e.key === "ArrowLeft") setI((x) => Math.max(0, x - 1)); };
    document.addEventListener("keydown", k);
    return () => { clearTimeout(t); document.removeEventListener("keydown", k); };
  }, [i, slides, onClose]);
  const s = stories[i % stories.length];
  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-50 grid place-items-center bg-black/90">
      <div className="relative aspect-[9/16] h-[90vh] max-w-full overflow-hidden rounded-lg" style={{ background: `linear-gradient(160deg, ${s.tone[0]}, ${s.tone[1]})` }}>
        <div className="absolute inset-x-2 top-2 flex gap-1">{Array.from({ length: slides }, (_, k) => <span key={k} className={`h-1 flex-1 rounded ${k <= i ? "bg-white" : "bg-white/30"}`} />)}</div>
        <button type="button" onClick={onClose} aria-label={L(lang, "বন্ধ", "Close")} className="absolute right-2 top-4 text-white"><X /></button>
        <button type="button" aria-label="‹" onClick={() => setI((x) => Math.max(0, x - 1))} className="absolute inset-y-0 left-0 w-1/3" />
        <button type="button" aria-label="›" onClick={() => setI((x) => Math.min(slides - 1, x + 1))} className="absolute inset-y-0 right-0 w-1/3" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 p-5 pt-20 text-white">
          <p className="text-xs uppercase tracking-wide opacity-80">{title} · {bnNum(lang, i + 1)}/{bnNum(lang, slides)}</p>
          <p className="mt-1 text-xl font-bold">{s.title}</p>
          <p className="mt-1 text-sm opacity-90">{s.summary}</p>
        </div>
        {i === slides - 1 && <Link href={s.href} className="absolute bottom-24 left-5 rounded bg-white px-3 py-1.5 text-sm font-semibold text-slate-900">{L(lang, "পুরো খবর পড়ুন", "Read the story")} →</Link>}
      </div>
    </div>
  );
}

export function GalleryPage({ lang, stories }: { lang: Lang; stories: Story[] }) {
  const { rows } = useCollection("galleries");
  const [open, setOpen] = useState<{ g: number; p: number } | null>(null);
  const list = (rows ?? []).filter((g) => g.status === "Published");
  const tone = (k: number) => stories[k % stories.length]?.tone ?? ["#333", "#777"];
  return (
    <>
      {list.map((g, gi) => (
        <section key={g.id} className="mb-8">
          <h2 className="mb-1 text-xl font-bold">{String(g.title)}</h2>
          <p className="mb-3 text-sm text-slate-500">📷 {String(g.photographer)} · {bnNum(lang, Number(g.photos))} {L(lang, "ছবি", "photos")}</p>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
            {Array.from({ length: Math.min(12, Number(g.photos) || 6) }, (_, p) => (
              <li key={p}><button type="button" onClick={() => setOpen({ g: gi, p })} aria-label={`${L(lang, "ছবি", "Photo")} ${p + 1}`} className="photo block aspect-square w-full rounded transition hover:opacity-90" style={{ background: `linear-gradient(${p * 40}deg, ${tone(gi * 7 + p)[0]}, ${tone(gi * 7 + p)[1]})` }} /></li>
            ))}
          </ul>
        </section>
      ))}
      {open && list[open.g] && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex flex-col bg-black/95 p-4 text-white" onKeyDown={(e) => e.key === "Escape" && setOpen(null)}>
          <div className="flex justify-between"><span>{String(list[open.g].title)} · {bnNum(lang, open.p + 1)}/{bnNum(lang, Math.min(12, Number(list[open.g].photos) || 6))}</span><button type="button" autoFocus onClick={() => setOpen(null)} aria-label={L(lang, "বন্ধ", "Close")}><X /></button></div>
          <div className="flex flex-1 items-center justify-center gap-3">
            <button type="button" onClick={() => setOpen({ ...open, p: Math.max(0, open.p - 1) })} aria-label="‹"><ChevronLeft size={36} /></button>
            <div className="photo aspect-[4/3] w-full max-w-4xl rounded" style={{ background: `linear-gradient(${open.p * 40}deg, ${tone(open.g * 7 + open.p)[0]}, ${tone(open.g * 7 + open.p)[1]})` }} />
            <button type="button" onClick={() => setOpen({ ...open, p: Math.min(Math.min(12, Number(list[open.g].photos) || 6) - 1, open.p + 1) })} aria-label="›"><ChevronRight size={36} /></button>
          </div>
          <p className="text-center text-sm text-white/70">{L(lang, "ছবি: ট্রু নিউজ (নমুনা)", "Photo: True News (sample)")}</p>
        </div>
      )}
    </>
  );
}

/* ================= podcasts ================= */

export function PodcastsPage({ lang }: { lang: Lang }) {
  const { rows } = useCollection("podcasts");
  const list = (rows ?? []).filter((p) => p.status === "Published");
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <ul className="grid gap-4">
        {list.map((p) => (
          <li key={p.id} className="rounded border border-slate-200 p-4">
            <p className="text-xs font-semibold text-[#D40000]">{String(p.series)} · {bnNum(lang, String(p.publishDate))}{p.sponsor ? ` · ${L(lang, "পৃষ্ঠপোষক", "Sponsor")}: ${p.sponsor}` : ""}</p>
            <h2 className="mt-1 text-lg font-bold">{String(p.title)}</h2>
            <div className="mt-3"><AudioPlayer lang={lang} title={String(p.title)} duration={String(p.duration)} /></div>
            {p.transcript ? <details className="mt-2 text-sm"><summary className="cursor-pointer font-semibold">{L(lang, "ট্রান্সক্রিপ্ট", "Transcript")}</summary><p className="mt-1 text-slate-600">{L(lang, "উপস্থাপক: স্বাগতম ট্রু নিউজ পডকাস্টে… (নমুনা ট্রান্সক্রিপ্ট)", "Host: Welcome to the True News Podcast… (sample transcript)")}</p></details> : null}
          </li>
        ))}
      </ul>
      <aside className="h-fit rounded border border-slate-200 p-4 text-sm">
        <h2 className="font-bold">🎧 {L(lang, "যেখানে শুনবেন", "Listen on")}</h2>
        <ul className="mt-2 grid gap-1">{["Spotify", "Apple Podcasts", "YouTube Music", "RSS"].map((x) => <li key={x}><a href={x === "RSS" ? "/feed.xml" : "#"} className="text-[#B00000] hover:underline">{x}</a></li>)}</ul>
      </aside>
    </div>
  );
}

/* ================= AI news assistant ================= */

const STOP = new Set("the a an of in on to and or is are was what who when where how why about news কি কী কে কেন কোথায় কখন খবর নিয়ে এর ও এবং আছে হয়েছে হবে সম্পর্কে বলুন জানতে চাই".split(" "));

// Light Bangla/English stemming so "ঘূর্ণিঝড়ের" matches "ঘূর্ণিঝড়" and "exports" matches "export".
const SUFFIXES = ["গুলোর", "গুলো", "দের", "কের", "েরা", "ের", "তে", "কে", "য়ের", "য়", "র", "ে", "ies", "es", "s"].map((x) => x.normalize("NFC"));
function stem(w: string) {
  for (const suf of SUFFIXES) if (w.endsWith(suf) && w.length - suf.length >= 3) return w.slice(0, -suf.length);
  return w;
}

export function AssistantPage({ lang, stories }: { lang: Lang; stories: Story[] }) {
  const on = useFeature("aiAssist");
  const [msgs, setMsgs] = useState<{ role: "user" | "bot"; text: string; sources?: Story[] }[]>([
    { role: "bot", text: L(lang, "স্বাগতম! আমি ট্রু নিউজের এআই সহকারী। শুধু ট্রু নিউজে প্রকাশিত খবর থেকে উত্তর দিই এবং সূত্র দেখাই। কী জানতে চান?", "Hello! I'm the True News assistant. I answer only from stories True News has published, and I show my sources. What would you like to know?") },
  ]);
  const [q, setQ] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = end.current?.parentElement;
    if (box && msgs.length > 1) box.scrollTop = box.scrollHeight;
  }, [msgs]);
  if (!on) return <Off lang={lang} what={L(lang, "এআই সহকারী", "The AI assistant")} />;
  const ask = (text: string) => {
    const terms = text.toLowerCase().normalize("NFC").split(/[\s,?।!.:;]+/).filter((w) => w.length > 1 && !STOP.has(w)).map(stem);
    const scored = stories
      .map((s) => {
        const title = s.title.toLowerCase().normalize("NFC");
        const hay = `${title} ${s.summary} ${s.sectionName} ${s.district ?? ""}`.toLowerCase().normalize("NFC");
        return { s, score: terms.reduce((n, t) => n + (hay.includes(t) ? (title.includes(t) ? 3 : 1) : 0), 0) };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || b.s.published.localeCompare(a.s.published))
      .slice(0, 3)
      .map((x) => x.s);
    const reply = scored.length
      ? { role: "bot" as const, text: L(lang, `ট্রু নিউজের প্রতিবেদন অনুযায়ী: ${scored.map((s) => s.summary).join(" ")}`, `According to True News reporting: ${scored.map((s) => s.summary).join(" ")}`), sources: scored }
      : { role: "bot" as const, text: L(lang, "এ বিষয়ে ট্রু নিউজে এখনো কোনো প্রতিবেদন পাইনি। অনুমান করে উত্তর দিই না। অন্য শব্দে জিজ্ঞেস করুন বা আমাদের খবর পাঠান।", "I couldn't find True News reporting on that. I don't guess. Try other words, or send us a tip.") };
    setMsgs((m) => [...m, { role: "user", text }, reply]);
  };
  const examples = lang === "bn" ? ["ঘূর্ণিঝড়ের সর্বশেষ কী?", "ভর্তি পরীক্ষা কবে?", "কুড়িগ্রামের খবর", "রপ্তানি নিয়ে কী হচ্ছে?"] : ["What's the latest on the cyclone?", "News from Kurigram", "What is happening with exports?", "Admission tests"];
  return (
    <div className="mx-auto max-w-3xl">
      <div className="h-[28rem] overflow-y-auto rounded border border-slate-200 bg-slate-50 p-4" aria-live="polite">
        {msgs.map((m, i) => (
          <div key={i} className={`mb-3 flex ${m.role === "user" ? "justify-end" : ""}`}>
            <div className={`max-w-[85%] rounded-lg px-4 py-2.5 text-[0.95rem] ${m.role === "user" ? "bg-[#D40000] text-white" : "border border-slate-200 bg-white"}`}>
              {m.role === "bot" && <span className="mb-1 block text-xs font-semibold text-[#D40000]">🤖 {L(lang, "ট্রু নিউজ সহকারী", "True News assistant")}</span>}
              {m.text}
              {m.sources && (
                <ol className="mt-2 grid gap-1 border-t border-slate-200 pt-2 text-sm">
                  {m.sources.map((s, k) => <li key={s.id}>[{bnNum(lang, k + 1)}] <Link href={s.href} className="text-[#B00000] underline">{s.title}</Link></li>)}
                </ol>
              )}
            </div>
          </div>
        ))}
        <div ref={end} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">{examples.map((e) => <button key={e} type="button" onClick={() => ask(e)} className="rounded-full border border-slate-300 px-3 py-1 text-sm hover:border-[#D40000]">{e}</button>)}</div>
      <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (q.trim()) { ask(q.trim()); setQ(""); } }}>
        <label htmlFor="ai-q" className="sr-only">{L(lang, "প্রশ্ন", "Question")}</label>
        <input id="ai-q" value={q} onChange={(e) => setQ(e.target.value)} className={inp} placeholder={L(lang, "খবর সম্পর্কে প্রশ্ন লিখুন…", "Ask about the news…")} />
        <button className={btnRed}>{L(lang, "জিজ্ঞেস", "Ask")}</button>
      </form>
      <p className="mt-2 text-xs text-slate-500">{L(lang, "উত্তর স্বয়ংক্রিয়ভাবে তৈরি; ভুল হতে পারে। সূত্র দেখে নিন। এলএলএম যুক্ত হলে একই নিয়ম (শুধু প্রকাশিত খবর, সূত্রসহ) প্রযোজ্য।", "Answers are automated and may be wrong; check the sources. When an LLM is connected, the same rules apply (published stories only, with citations).")}</p>
    </div>
  );
}

/* ================= help centre ================= */

const FAQ: { k: RegExp; bn: string; en: string }[] = [
  { k: /pay|bkash|nagad|rocket|টাকা|পেমেন্ট|বিকাশ|নগদ|subscri|সদস্য|member/i, bn: "সদস্যপদ: মাসিক ৯৯ টাকা বা বার্ষিক ৯৯৯ টাকা। বিকাশ, নগদ, রকেট, কার্ড বা ব্যাংকে পরিশোধ করা যায়। টাকা কেটে গেলে কিন্তু সক্রিয় না হলে টিকিট খুলুন; ২৪ ঘণ্টার মধ্যে সমাধান।", en: "Membership is ৳99 a month or ৳999 a year, payable by bKash, Nagad, Rocket, card or bank. If you were charged but not activated, open a ticket; we fix it within 24 hours." },
  { k: /cancel|refund|বাতিল|ফেরত/i, bn: "অ্যাকাউন্ট → সদস্যপদ থেকে যেকোনো সময় বাতিল করুন। ৭ দিনের মধ্যে বাতিলে পুরো টাকা ফেরত।", en: "Cancel any time in Account → Membership. Cancel within 7 days for a full refund." },
  { k: /advert|বিজ্ঞাপন|rate|sponsor/i, bn: "বিজ্ঞাপনের জন্য ‘বিজ্ঞাপন দিন’ পাতা দেখুন বা ads@truenews.press-এ লিখুন। রেট কার্ড স্বয়ংক্রিয়ভাবে পাঠানো হয়।", en: "See the Advertise page or write to ads@truenews.press. The rate card is sent automatically." },
  { k: /send|tip|খবর পাঠা|ছবি|তথ্য দি/i, bn: "‘খবর পাঠান’ পাতা থেকে ছবি ও তথ্য পাঠান। স্পর্শকাতর তথ্যের জন্য ‘গোপনে তথ্য দিন’ দেখুন।", en: "Use Send us news for tips and photos. For sensitive information, see Send a secure tip." },
  { k: /correct|ভুল|সংশোধ|complain|অভিযোগ/i, bn: "ভুল তথ্য পেলে খবরের নিচে ‘ভুল তথ্য জানান’ চাপুন বা ‘অভিযোগ ও সংশোধন’ পাতায় যান। ৭২ ঘণ্টার মধ্যে উত্তর দিই।", en: "Tap ‘Report an error’ under any story or use Complaints & corrections. We reply within 72 hours." },
  { k: /app|অ্যাপ|notif|নোটিফ/i, bn: "অ্যাপ গুগল প্লে ও অ্যাপ স্টোরে। ব্রাউজারে নোটিফিকেশন চালু করতে অ্যাকাউন্ট → নিউজলেটার ও নোটিফিকেশন দেখুন।", en: "Get the app on Google Play and the App Store. To turn on browser alerts, see Account → Newsletters & alerts." },
  { k: /privacy|data|গোপনীয়|তথ্য মুছ|delete/i, bn: "অ্যাকাউন্ট → গোপনীয়তা থেকে আপনার তথ্য ডাউনলোড বা মুছে ফেলার অনুরোধ করুন।", en: "Download or delete your data in Account → Privacy." },
  { k: /job|চাকরি/i, bn: "চাকরির বিজ্ঞাপন দিতে ‘চাকরি’ পাতায় ‘চাকরির বিজ্ঞাপন দিন’ চাপুন।", en: "To post a job, open Jobs and choose Post a job." },
];

export function SupportPage({ lang }: { lang: Lang }) {
  const tickets = useCollection("tickets");
  const [chat, setChat] = useState<{ me: boolean; t: string }[]>([{ me: false, t: L(lang, "কীভাবে সাহায্য করতে পারি? সদস্যপদ, পেমেন্ট, বিজ্ঞাপন, সংশোধন বা অ্যাপ নিয়ে জিজ্ঞেস করুন।", "How can I help? Ask about membership, payments, advertising, corrections or the app.") }]);
  const [q, setQ] = useState("");
  const [ticket, setTicket] = useState("");
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded border border-slate-200 p-4">
        <h2 className="mb-2 font-bold">💬 {L(lang, "সহায়তা চ্যাট", "Help chat")}</h2>
        <div className="h-72 overflow-y-auto rounded bg-slate-50 p-3" aria-live="polite">
          {chat.map((m, i) => <p key={i} className={`mb-2 w-fit max-w-[90%] rounded-lg px-3 py-2 text-sm ${m.me ? "ml-auto bg-[#D40000] text-white" : "border border-slate-200 bg-white"}`}>{m.t}</p>)}
        </div>
        <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!q.trim()) return; const hit = FAQ.find((f) => f.k.test(q)); setChat((c) => [...c, { me: true, t: q }, { me: false, t: hit ? (lang === "bn" ? hit.bn : hit.en) : L(lang, "দুঃখিত, বুঝতে পারিনি। পাশের ফর্মে টিকিট খুলুন; একজন সহকর্মী উত্তর দেবেন।", "Sorry, I didn't get that. Open a ticket with the form and a colleague will reply.") }]); setQ(""); }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} className={inp} placeholder={L(lang, "প্রশ্ন লিখুন", "Type a question")} aria-label={L(lang, "প্রশ্ন", "Question")} />
          <button className={btnRed}>{L(lang, "পাঠান", "Send")}</button>
        </form>
      </section>
      <section className="rounded border border-slate-200 p-4">
        <h2 className="mb-2 font-bold">🎫 {L(lang, "টিকিট খুলুন", "Open a ticket")}</h2>
        {ticket ? <p className="rounded bg-green-50 p-3 text-sm text-green-800">✓ {L(lang, `টিকিট নম্বর ${ticket}। ইমেইলে উত্তর পাবেন (সাধারণত ২৪ ঘণ্টায়)।`, `Ticket ${ticket} opened. We'll reply by email (usually within 24 hours).`)}</p> : (
          <form className="grid gap-2" onSubmit={async (e) => { e.preventDefault(); const f = new FormData(e.currentTarget); const rec = await tickets.create({ subject: f.get("subject"), channel: "Web form", category: f.get("category"), priority: f.get("category") === "Subscription" ? "High" : "Normal", status: "Open", assignee: "", csat: 0 }); setTicket(rec.id.toUpperCase()); }}>
            <Field label={L(lang, "বিষয়", "Subject")}><input name="subject" required className={inp} /></Field>
            <Field label={L(lang, "ধরন", "Category")}><select name="category" className={inp}>{["Subscription", "Advertising", "Technical", "News complaint", "Jobs", "Other"].map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label={L(lang, "ইমেইল", "Email")}><input name="email" type="email" required className={inp} /></Field>
            <Field label={L(lang, "বিস্তারিত", "Details")}><textarea name="details" rows={4} className={inp} /></Field>
            <button className={btnRed}>{L(lang, "জমা দিন", "Submit")}</button>
          </form>
        )}
      </section>
    </div>
  );
}

/* ================= press card verification ================= */

export function VerifyPage({ lang }: { lang: Lang }) {
  const { rows } = useCollection("press-cards");
  const [no, setNo] = useState("");
  const [hit, setHit] = useState<Record<string, unknown> | null | undefined>(undefined);
  const tone: Record<string, string> = { Valid: "border-green-600 bg-green-50", Expired: "border-amber-500 bg-amber-50", Revoked: "border-red-600 bg-red-50", Pending: "border-slate-400 bg-slate-50" };
  return (
    <div className="max-w-xl">
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); setHit((rows ?? []).find((r) => String(r.number).toUpperCase() === no.trim().toUpperCase()) ?? null); }}>
        <label htmlFor="pc" className="sr-only">{L(lang, "কার্ড নম্বর", "Card number")}</label>
        <input id="pc" value={no} onChange={(e) => setNo(e.target.value)} className={inp} placeholder="TN-PC-0001" required />
        <button className={btnRed}>{L(lang, "যাচাই", "Verify")}</button>
      </form>
      {hit === null && <p className="mt-4 rounded border-2 border-red-600 bg-red-50 p-4">❌ {L(lang, "এই নম্বরে কোনো ট্রু নিউজ প্রেস কার্ড নেই। কেউ ট্রু নিউজের নামে প্রতারণা করলে আমাদের জানান।", "No True News press card has this number. If someone is using our name, please tell us.")}</p>}
      {hit && (
        <div className={`mt-4 rounded border-2 p-4 ${tone[String(hit.status)] ?? ""}`}>
          <p className="text-lg font-bold">{hit.status === "Valid" ? "✅" : hit.status === "Revoked" ? "⛔" : "⚠️"} {String(hit.status)}</p>
          <dl className="mt-2 grid grid-cols-2 gap-1 text-sm">
            <dt className="text-slate-500">{L(lang, "নাম", "Holder")}</dt><dd>{String(hit.holder)}</dd>
            <dt className="text-slate-500">{L(lang, "এলাকা", "Area")}</dt><dd>{String(hit.district)}</dd>
            <dt className="text-slate-500">{L(lang, "মেয়াদ", "Valid until")}</dt><dd>{bnNum(lang, String(hit.expires))}</dd>
          </dl>
        </div>
      )}
      <p className="mt-4 text-sm text-slate-500">{L(lang, "শুধু নাম, এলাকা ও মেয়াদ দেখানো হয়; ব্যক্তিগত তথ্য নয়। নমুনা নম্বর: TN-PC-0001", "Only name, area and validity are shown, never private data. Try sample number TN-PC-0001.")}</p>
    </div>
  );
}

/* ================= secure tip ================= */

export function SecureTipForm({ lang }: { lang: Lang }) {
  const { create } = useCollection("submissions");
  const [code, setCode] = useState("");
  if (code)
    return (
      <div className="rounded border-2 border-green-600 p-4">
        <p className="font-bold">✓ {L(lang, "তথ্য পৌঁছেছে।", "Received.")}</p>
        <p className="mt-1 text-sm">{L(lang, "এই কোডটি গোপনে লিখে রাখুন; পরে এটি দিয়েই আমরা আপনার সঙ্গে যোগাযোগ রাখব:", "Write this code down privately; it is how we stay in touch:")}</p>
        <p className="mt-2 font-mono text-2xl tracking-widest">{code}</p>
      </div>
    );
  return (
    <form className="grid gap-3" onSubmit={async (e) => { e.preventDefault(); const f = new FormData(e.currentTarget); const c = `TN-SEC-${Math.random().toString(36).slice(2, 8).toUpperCase()}`; await create({ ref: c, district: f.get("district") || "—", summary: L(lang, "গোপন তথ্য (বিস্তারিত সীমিত-প্রবেশাধিকার)", "Secure tip (details restricted)"), files: 0, scan: "Clean", consent: true, status: "Held", details: "Restricted: visible to the investigations editor only." }); setCode(c); }}>
      <Field label={L(lang, "কী জানাতে চান", "What do you want to tell us")}><textarea name="tip" required rows={5} className={inp} /></Field>
      <Field label={L(lang, "জেলা (ঐচ্ছিক)", "District (optional)")}><input name="district" className={inp} /></Field>
      <p className="rounded bg-amber-50 p-3 text-sm text-amber-900">⚠️ {L(lang, "অফিস বা প্রতিষ্ঠানের কম্পিউটার/ওয়াই-ফাই ব্যবহার করবেন না। নাম বা ফোন নম্বর দিতে হবে না।", "Don't use a work computer or work Wi-Fi. You don't need to give your name or number.")}</p>
      <button className={btnRed}>{L(lang, "গোপনে পাঠান", "Send securely")}</button>
    </form>
  );
}

/* ================= news map ================= */

type MapDiv = { slug: string; name: string; count: number; col: number; row: number; districts: { slug: string; name: string; count: number }[]; latest: { title: string; href: string }[] };

export function NewsMap({ lang, divisions }: { lang: Lang; divisions: MapDiv[] }) {
  const [sel, setSel] = useState(divisions[0]?.slug);
  const d = divisions.find((x) => x.slug === sel) ?? divisions[0];
  const max = Math.max(...divisions.map((x) => x.count), 1);
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,26rem)_1fr]">
      <div className="grid aspect-[4/5] grid-cols-4 grid-rows-5 gap-1.5" role="group" aria-label={L(lang, "বিভাগভিত্তিক মানচিত্র", "Map by division")}>
        {divisions.map((x) => (
          <button
            key={x.slug}
            type="button"
            onClick={() => setSel(x.slug)}
            aria-pressed={sel === x.slug}
            style={{ gridColumn: x.col, gridRow: x.row, background: `rgba(212,0,0,${0.15 + (x.count / max) * 0.75})` }}
            className={`flex flex-col items-center justify-center rounded-lg p-1 text-center font-bold text-white shadow-sm transition hover:scale-[1.03] ${sel === x.slug ? "ring-4 ring-slate-900" : ""}`}
            data-keep-colour
          >
            <span className="text-[0.95rem] leading-tight drop-shadow">{x.name}</span>
            <span className="text-xs font-normal drop-shadow">{bnNum(lang, x.count)} {L(lang, "খবর", "stories")}</span>
          </button>
        ))}
      </div>
      {d && (
        <section>
          <h2 className="text-2xl font-bold text-[#D40000]">{d.name}</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {d.districts.map((ds) => <li key={ds.slug}><Link href={base(lang, `/country/${ds.slug}`)} className="inline-flex items-center gap-1 rounded-full border border-slate-300 px-3 py-1 text-sm hover:border-slate-900">{ds.name}{ds.count > 0 && <b className="text-[#D40000]">{bnNum(lang, ds.count)}</b>}</Link></li>)}
          </ul>
          <h3 className="mb-2 mt-5 font-bold">{L(lang, "সর্বশেষ", "Latest")}</h3>
          <ul className="divide-y divide-slate-200">{d.latest.length ? d.latest.map((s) => <li key={s.href} className="py-2"><Link href={s.href} className="font-semibold hover:text-[#B00000]">{s.title}</Link></li>) : <li className="py-2 text-slate-500">{L(lang, "এই বিভাগের খবর এখনো নেই।", "No stories from this division yet.")}</li>}</ul>
        </section>
      )}
    </div>
  );
}
