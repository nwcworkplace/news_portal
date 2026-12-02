"use client";

// Newsroom reports: who published what (task report), hits per user (with a
// Google Analytics CSV import), and printable website performance reports
// (daily, monthly and month-versus-month). "Download PDF" uses the browser's
// print-to-PDF, so the PDF matches the preview exactly.
import { useEffect, useMemo, useState } from "react";
import { clicks as adClicks, delivered as adDelivered, readCounters, spend as adSpend } from "@/lib/ads/engine";
import type { Rec } from "@/lib/store";
import { data, useCollection } from "@/lib/store/client";

import { Icon } from "./icons";
import { Button, Card, Field, Notice, PageHeader, cx, inputCls, toast } from "./ui";

const PUB = /Published|Updated|Corrected/;
const iso = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (s: string, n: number) => { const d = new Date(`${s}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
const pubDay = (a: Rec) => String(a.publishAt || a.createdAt || "").slice(0, 10);
const who = (a: Rec) => String(a.createdBy || a.author || "Unknown").replace(/ \(AI-assisted\)$/, "");
const k = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : n >= 1e4 ? `${Math.round(n / 1e3)}K` : n.toLocaleString("en-IN"));

/** Reports depend on today's date and this browser's data, so they render after load (no server/browser mismatch). */
function ClientOnly({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready ? <>{children}</> : <p className="py-10 text-center text-sm text-slate-500">Loading report…</p>;
}

function printAs(name: string) {
  const old = document.title;
  document.title = name;
  window.print();
  setTimeout(() => (document.title = old), 500);
}

/* ---------- Task report ---------- */

export function TaskReport() {
  return <ClientOnly><TaskReportInner /></ClientOnly>;
}

function TaskReportInner() {
  const arts = useCollection("articles");
  const staff = useCollection("staff");
  const today = iso(new Date());
  const [span, setSpan] = useState("15");
  const [from, setFrom] = useState(addDays(today, -15));
  const [to, setTo] = useState(today);
  const [user, setUser] = useState("");
  const [dept, setDept] = useState("");
  const setSpanDays = (v: string) => { setSpan(v); if (v !== "custom") { setFrom(v === "month" ? `${today.slice(0, 8)}01` : addDays(today, -Number(v))); setTo(today); } };
  const deptOf = (name: string) => String((staff.rows ?? []).find((s) => s.name === name)?.department ?? "—");
  const rows = useMemo(() => {
    const m = new Map<string, { total: number; published: number; drafts: number; words: number }>();
    for (const a of arts.rows ?? []) {
      const d = pubDay(a);
      if (d < from || d > to) continue;
      const n = who(a);
      if (user && n !== user) continue;
      if (dept && deptOf(n) !== dept) continue;
      const x = m.get(n) ?? { total: 0, published: 0, drafts: 0, words: 0 };
      x.total++;
      if (PUB.test(String(a.status))) x.published++; else x.drafts++;
      x.words += String(a.body ?? "").split(/\s+/).filter(Boolean).length;
      m.set(n, x);
    }
    return [...m.entries()].sort((a, b) => b[1].total - a[1].total);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- deptOf reads staff rows
  }, [arts.rows, staff.rows, from, to, user, dept]);
  const people = [...new Set((arts.rows ?? []).map(who))].sort();
  const depts = [...new Set((staff.rows ?? []).map((s) => String(s.department ?? "")).filter(Boolean))];
  const total = rows.reduce((n, [, x]) => n + x.total, 0);
  return (
    <div>
      <PageHeader title="Task report" icon="ClipboardCheck" sub="How many stories each person created in a period, with published and draft counts." actions={<Button icon="Download" onClick={() => printAs(`TrueNews_Task_Report_${from}_to_${to}`)}>Print / PDF</Button>} />
      <Card className="print:hidden">
        <div className="flex flex-wrap items-end gap-2">
          <Field label="Period"><select className={inputCls} value={span} onChange={(e) => setSpanDays(e.target.value)}><option value="0">Today</option><option value="7">Last 7 days</option><option value="15">Last 15 days</option><option value="30">Last 30 days</option><option value="month">This month</option><option value="custom">Custom</option></select></Field>
          <Field label="From"><input type="date" className={inputCls} value={from} onChange={(e) => { setFrom(e.target.value); setSpan("custom"); }} /></Field>
          <Field label="To"><input type="date" className={inputCls} value={to} onChange={(e) => { setTo(e.target.value); setSpan("custom"); }} /></Field>
          <Field label="User"><select className={inputCls} value={user} onChange={(e) => setUser(e.target.value)}><option value="">Everyone</option>{people.map((p) => <option key={p}>{p}</option>)}</select></Field>
          <Field label="Department"><select className={inputCls} value={dept} onChange={(e) => setDept(e.target.value)}><option value="">All departments</option>{depts.map((d) => <option key={d}>{d}</option>)}</select></Field>
        </div>
      </Card>
      <Card className="mt-5" title={`Report by user · ${from} to ${to}`}>
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-3 py-2">Name</th><th className="px-3 py-2">Department</th><th className="px-3 py-2 text-right">Stories</th><th className="px-3 py-2 text-right">Published</th><th className="px-3 py-2 text-right">Drafts / review</th><th className="px-3 py-2 text-right">Words</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map(([n, x]) => <tr key={n}><td className="px-3 py-2 font-medium">{n}</td><td className="px-3 py-2 text-slate-600">{deptOf(n)}</td><td className="px-3 py-2 text-right tabular-nums">{x.total}</td><td className="px-3 py-2 text-right tabular-nums">{x.published}</td><td className="px-3 py-2 text-right tabular-nums">{x.drafts}</td><td className="px-3 py-2 text-right tabular-nums">{x.words.toLocaleString("en-IN")}</td></tr>)}
            {!rows.length && <tr><td colSpan={6} className="px-3 py-6 text-center text-slate-500">No stories in this period.</td></tr>}
          </tbody>
          {rows.length > 0 && <tfoot><tr className="font-semibold"><td className="px-3 py-2" colSpan={2}>Total</td><td className="px-3 py-2 text-right tabular-nums">{total}</td><td colSpan={3} /></tr></tfoot>}
        </table>
      </Card>
    </div>
  );
}

/* ---------- Hit report (+ Google Analytics CSV import) ---------- */

/** Parses a Google Analytics "Pages and screens" CSV export: finds the page path/title and views columns. */
function parseGaCsv(text: string) {
  const lines = text.split(/\r?\n/).filter((l) => l && !l.startsWith("#"));
  const split = (l: string) => (l.match(/("([^"]|"")*"|[^,]*)(,|$)/g) ?? []).map((c) => c.replace(/,$/, "").replace(/^"|"$/g, "").replace(/""/g, '"').trim());
  const hi = lines.findIndex((l) => /views|pageviews/i.test(l));
  if (hi < 0) return [];
  const head = split(lines[hi]).map((h) => h.toLowerCase());
  const pi = head.findIndex((h) => /page path|page location|landing page|page title|path/.test(h));
  const vi = head.findIndex((h) => /^views$|pageviews|screen page views/.test(h));
  if (pi < 0 || vi < 0) return [];
  return lines.slice(hi + 1).map(split).map((c) => ({ page: c[pi] ?? "", views: Number(String(c[vi] ?? "0").replace(/[^\d.]/g, "")) || 0 })).filter((r) => r.page && r.views);
}

export function HitReport() {
  return <ClientOnly><HitReportInner /></ClientOnly>;
}

function HitReportInner() {
  const arts = useCollection("articles");
  const thisMonth = iso(new Date()).slice(0, 7);
  const [month, setMonth] = useState(thisMonth);
  const [user, setUser] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [note, setNote] = useState("");
  const rows = useMemo(() => {
    const m = new Map<string, { news: number; hits: number }>();
    for (const a of arts.rows ?? []) {
      if (!PUB.test(String(a.status)) || pubDay(a).slice(0, 7) !== month) continue;
      const n = who(a);
      if (user && n !== user) continue;
      const x = m.get(n) ?? { news: 0, hits: 0 };
      x.news++;
      x.hits += Number(a.views ?? 0);
      m.set(n, x);
    }
    return [...m.entries()].sort((a, b) => b[1].hits - a[1].hits);
  }, [arts.rows, month, user]);
  const process = async () => {
    if (!file) return;
    const items = parseGaCsv(await file.text());
    if (!items.length) return setNote("No page and views columns found. Export “Pages and screens” from Google Analytics as CSV.");
    let matched = 0;
    for (const a of arts.rows ?? []) {
      const id = String(a.id);
      const num = id.replace(/\D/g, "");
      const hit = items.filter((r) => r.page.includes(`id=${encodeURIComponent(id)}`) || r.page.includes(`id=${id}`) || (num.length >= 5 && new RegExp(`/${num}(/|$)`).test(r.page)) || r.page === a.title);
      if (!hit.length) continue;
      await data.update("articles", a.id, { views: hit.reduce((n, r) => n + r.views, 0) });
      matched++;
    }
    setNote(`${items.length} pages read, ${matched} stories updated with their hits.`);
    toast("Analytics data processed");
  };
  const people = [...new Set((arts.rows ?? []).map(who))].sort();
  const months = [...new Set((arts.rows ?? []).map((a) => pubDay(a).slice(0, 7)).filter(Boolean).concat(thisMonth))].sort().reverse();
  return (
    <div>
      <PageHeader title="Hit report" icon="Filter" sub="Story hits per user for a month. Hits come from Google Analytics: export “Pages and screens” as CSV and process it here." actions={<Button icon="Download" onClick={() => printAs(`TrueNews_Hit_Report_${month}`)}>Print / PDF</Button>} />
      <div className="grid gap-5 lg:grid-cols-[1fr_22rem]">
        <Card title={`Article hits · ${month}${user ? ` · ${user}` : " · all users"}`}>
          <div className="mb-3 flex flex-wrap gap-2 print:hidden">
            <select aria-label="Month" className={cx(inputCls, "w-auto")} value={month} onChange={(e) => setMonth(e.target.value)}>{months.map((m) => <option key={m}>{m}</option>)}</select>
            <select aria-label="User" className={cx(inputCls, "w-auto")} value={user} onChange={(e) => setUser(e.target.value)}><option value="">All users</option>{people.map((p) => <option key={p}>{p}</option>)}</select>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500"><tr><th className="w-12 px-3 py-2">SL</th><th className="px-3 py-2">User</th><th className="px-3 py-2 text-right">Total news</th><th className="px-3 py-2 text-right">Total hits</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map(([n, x], i) => <tr key={n}><td className="px-3 py-2 text-slate-500">{i + 1}</td><td className="px-3 py-2 font-medium">{n}</td><td className="px-3 py-2 text-right tabular-nums">{x.news}</td><td className="px-3 py-2 text-right tabular-nums">{x.hits.toLocaleString("en-IN")}</td></tr>)}
              {!rows.length && <tr><td colSpan={4} className="px-3 py-6 text-center text-slate-500">No published stories in this month.</td></tr>}
            </tbody>
          </table>
        </Card>
        <Card title="Process Google Analytics data" className="print:hidden">
          <div className="grid gap-3">
            <Field label="CSV file" hint="Google Analytics → Reports → Engagement → Pages and screens → Share → Download CSV."><input type="file" accept=".csv,text/csv" className="text-sm" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></Field>
            <Button tone="success" icon="RefreshCw" disabled={!file} onClick={process}>Process data</Button>
            {note && <Notice>{note}</Notice>}
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ---------- Website performance reports ---------- */

type Kpis = { activeUsers: number; newUsers: number; sessions: number; views: number; engagement: number; avgTime: number };
type Period = { kpis: Kpis; sources: [string, number][]; devices: [string, number][]; countries: [string, number][] };

function seeded(key: string) {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/**
 * Sample audience numbers, stable for the same day or month. Replace with the
 * Google Analytics Data API (runReport) once a GA4 property is connected.
 */
function sampleAnalytics(key: string, days: number): Period {
  const r = seeded(key);
  const users = Math.round((150_000 + r() * 90_000) * days);
  const sessions = Math.round(users * (1.15 + r() * 0.2));
  const split = (names: string[], weights: number[], total: number): [string, number][] => {
    const w = weights.map((x) => x * (0.85 + r() * 0.3));
    const s = w.reduce((a, b) => a + b, 0);
    return names.map((n, i) => [n, Math.round((total * w[i]) / s)] as [string, number]).sort((a, b) => b[1] - a[1]);
  };
  return {
    kpis: { activeUsers: users, newUsers: Math.round(users * (0.62 + r() * 0.1)), sessions, views: Math.round(sessions * (2.1 + r() * 0.6)), engagement: 0.55 + r() * 0.2, avgTime: Math.round(55 + r() * 50) },
    sources: split(["Organic Search", "Organic Social", "Direct", "Google News & Discover", "Referral", "Push alerts", "Email", "AI assistants"], [38, 27, 16, 9, 4, 3, 2, 1], users),
    devices: split(["Mobile", "Desktop", "Tablet"], [78, 19, 3], users),
    countries: split(["Bangladesh", "Saudi Arabia", "United Arab Emirates", "United States", "United Kingdom", "Malaysia", "India", "Qatar"], [82, 4, 3, 3, 2.5, 2, 2, 1.5], users),
  };
}

function adStats(campaigns: Rec[]) {
  const counters = readCounters();
  const paid = campaigns.filter((c) => c.priority !== "House");
  const imp = paid.reduce((n, c) => n + adDelivered(c, counters), 0);
  const clk = paid.reduce((n, c) => n + adClicks(c, counters), 0);
  const rev = paid.reduce((n, c) => n + adSpend(c, counters), 0);
  return { live: paid.filter((c) => c.status === "Live").length, imp, clk, ctr: imp ? (clk / imp) * 100 : 0, rev, rpm: imp ? (rev / imp) * 1000 : 0 };
}

const change = (a: number, b: number) => (a ? ((b - a) / a) * 100 : 0);
function Delta({ a, b, invert }: { a: number; b: number; invert?: boolean }) {
  const d = change(a, b);
  const good = invert ? d < 0 : d > 0;
  if (!Number.isFinite(d) || Math.abs(d) < 0.005) return <span className="text-slate-500">0.00%</span>;
  return <span className={cx("font-semibold", good ? "text-emerald-700" : "text-red-700")}>{d > 0 ? "▲" : "▼"} {Math.abs(d).toFixed(2)}%</span>;
}

function Paper({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-[52rem] rounded-xl bg-white p-10 shadow-sm ring-1 ring-slate-200 print:max-w-none print:p-0 print:shadow-none print:ring-0">{children}</div>;
}
function ReportHead({ title, right, sub }: { title: string; right: string; sub: string }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b-4 border-[#D40000] pb-4">
      <div><p className="font-display text-3xl font-extrabold tracking-tight"><span className="font-light">True</span> News<span className="text-[#D40000]">.</span></p><p className="mt-1 text-xs font-bold uppercase tracking-[0.2em] text-slate-500">{title}</p></div>
      <div className="text-right"><p className="text-xs uppercase tracking-[0.15em] text-slate-500">Report</p><p className="text-2xl font-bold">{right}</p><p className="text-sm text-slate-500">{sub}</p></div>
    </header>
  );
}
function H({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-2 mt-7 border-l-4 border-[#D40000] pl-2 text-sm font-bold uppercase tracking-[0.12em]">{children}</h2>;
}
const th = "border-b-2 border-[#D40000] bg-red-50/50 px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide";
const td = "border-b border-slate-100 px-3 py-2";

function topStories(arts: Rec[], from: string, to: string, n = 20) {
  const pool = arts.filter((a) => PUB.test(String(a.status)) && pubDay(a) >= from && pubDay(a) <= to);
  return pool.sort((a, b) => Number(b.views ?? 0) - Number(a.views ?? 0)).slice(0, n);
}
const site = () => (typeof window !== "undefined" ? window.location.origin : "https://truenews.press");
const storyUrl = (a: Rec) => `${site()}${a.edition === "en" ? "/en" : ""}/story?id=${a.id}`;

export function WebsiteReport({ kind }: { kind: "daily" | "monthly" }) {
  return <ClientOnly><WebsiteReportInner kind={kind} /></ClientOnly>;
}

function WebsiteReportInner({ kind }: { kind: "daily" | "monthly" }) {
  const arts = useCollection("articles");
  const campaigns = useCollection("ad-campaigns");
  const today = iso(new Date());
  const [date, setDate] = useState(today);
  const [month, setMonth] = useState(today.slice(0, 7));
  const daily = kind === "daily";
  const from = daily ? date : `${month}-01`;
  const to = daily ? date : addDays(addDays(`${month}-01`, 32).slice(0, 8) + "01", -1);
  const prevFrom = daily ? addDays(date, -1) : addDays(`${month}-01`, -1).slice(0, 8) + "01";
  const prevTo = daily ? addDays(date, -1) : addDays(`${month}-01`, -1);
  const days = daily ? 1 : Number(to.slice(8, 10));
  const cur = sampleAnalytics(`${kind}:${from}`, days);
  const prev = sampleAnalytics(`${kind}:${prevFrom}`, daily ? 1 : Number(prevTo.slice(8, 10)));
  const all = arts.rows ?? [];
  const pubCount = (f: string, t: string) => all.filter((a) => PUB.test(String(a.status)) && pubDay(a) >= f && pubDay(a) <= t).length;
  const top = topStories(all, daily ? addDays(date, -6) : from, to);
  const topViews = top.reduce((n, a) => n + Number(a.views ?? 0), 0) || 1;
  const ads = adStats(campaigns.rows ?? []);
  const label = daily ? new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
  const file = `TrueNews_${daily ? "Daily" : "Monthly"}_Report_${label.replace(/\s+/g, "_")}`;
  const rowsK: [string, number, number, ((n: number) => string)?, boolean?][] = [
    ["Published articles", pubCount(from, to), pubCount(prevFrom, prevTo), (n) => n.toLocaleString("en-IN")],
    ["Active users", cur.kpis.activeUsers, prev.kpis.activeUsers, k],
    ["New users", cur.kpis.newUsers, prev.kpis.newUsers, k],
    ["Sessions", cur.kpis.sessions, prev.kpis.sessions, k],
    ["Views (page views)", cur.kpis.views, prev.kpis.views, k],
    ["Engagement rate", cur.kpis.engagement, prev.kpis.engagement, (n) => `${(n * 100).toFixed(1)}%`],
    ["Average engagement time", cur.kpis.avgTime, prev.kpis.avgTime, (n) => `${n}s`],
  ];
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl bg-slate-900 px-4 py-3 text-sm text-white print:hidden">
        <span>Preview — <b className="text-red-300">{file}.pdf</b></span>
        <span className="ml-auto">{daily ? "Report date" : "Month"}</span>
        {daily ? <input type="date" aria-label="Report date" className="rounded-lg bg-slate-800 px-2 py-1" value={date} onChange={(e) => setDate(e.target.value)} /> : <input type="month" aria-label="Month" className="rounded-lg bg-slate-800 px-2 py-1" value={month} onChange={(e) => setMonth(e.target.value)} />}
        <Button tone="danger" icon="Download" onClick={() => printAs(file)}>Download PDF</Button>
      </div>
      <div className="mb-3 print:hidden"><Notice>Audience, traffic, device and country figures are sample numbers until Google Analytics 4 is connected. Published articles, top stories (story views) and ad figures come from your data.</Notice></div>
      <Paper>
        <ReportHead title={`${daily ? "Daily" : "Monthly"} website performance report`} right={label} sub={daily ? "Reporting period: last 24 hours" : `${from} to ${to}`} />
        <H>Audience overview & executive summary</H>
        <table className="w-full text-sm"><thead><tr><th className={th}>KPI</th><th className={cx(th, "text-right")}>{daily ? "Today" : "This month"}</th><th className={cx(th, "text-right")}>{daily ? "Yesterday" : "Last month"}</th><th className={cx(th, "text-right")}>Change</th></tr></thead>
          <tbody>{rowsK.map(([n, a, b, f]) => <tr key={n}><td className={td}>{n}</td><td className={cx(td, "text-right tabular-nums")}>{f ? f(a) : a}</td><td className={cx(td, "text-right tabular-nums")}>{f ? f(b) : b}</td><td className={cx(td, "text-right")}><Delta a={b} b={a} /></td></tr>)}</tbody></table>
        <H>Top {Math.min(20, top.length) || 20} most viewed articles</H>
        {top.length ? (
          <table className="w-full text-sm"><thead><tr><th className={cx(th, "w-14")}>Rank</th><th className={th}>Article</th><th className={cx(th, "text-right")}>Views</th></tr></thead>
            <tbody>{top.map((a, i) => <tr key={a.id}><td className={td}>{i + 1}</td><td className={td}><p>{String(a.title)}</p><p className="break-all text-xs text-[#D40000]">{storyUrl(a)}</p></td><td className={cx(td, "text-right tabular-nums")}>{Number(a.views ?? 0).toLocaleString("en-IN")} <span className="text-slate-400">({((Number(a.views ?? 0) / topViews) * 100).toFixed(2)}%)</span></td></tr>)}</tbody></table>
        ) : <p className="text-sm text-slate-500">No stories published in this period.</p>}
        <div className="grid gap-x-8 md:grid-cols-2 print:grid-cols-2">
          <div><H>Traffic sources</H><table className="w-full text-sm"><thead><tr><th className={th}>Source</th><th className={cx(th, "text-right")}>Users</th><th className={cx(th, "text-right")}>%</th></tr></thead><tbody>{cur.sources.map(([n, v]) => <tr key={n}><td className={td}>{n}</td><td className={cx(td, "text-right tabular-nums")}>{v.toLocaleString("en-IN")}</td><td className={cx(td, "text-right tabular-nums")}>{((v / cur.kpis.activeUsers) * 100).toFixed(2)}%</td></tr>)}</tbody></table></div>
          <div>
            <H>Device breakdown</H><table className="w-full text-sm"><thead><tr><th className={th}>Device</th><th className={cx(th, "text-right")}>Active users</th></tr></thead><tbody>{cur.devices.map(([n, v]) => <tr key={n}><td className={td}>{n}</td><td className={cx(td, "text-right tabular-nums")}>{v.toLocaleString("en-IN")}</td></tr>)}</tbody></table>
            <H>Top countries</H><table className="w-full text-sm"><thead><tr><th className={th}>Country</th><th className={cx(th, "text-right")}>Active users</th></tr></thead><tbody>{cur.countries.slice(0, 6).map(([n, v]) => <tr key={n}><td className={td}>{n}</td><td className={cx(td, "text-right tabular-nums")}>{v.toLocaleString("en-IN")}</td></tr>)}</tbody></table>
          </div>
        </div>
        <H>Advertising performance (True News ad engine)</H>
        <table className="w-full text-sm"><thead><tr><th className={th}>Metric</th><th className={cx(th, "text-right")}>Value</th></tr></thead><tbody>
          {([["Live paid campaigns", String(ads.live)], ["Ad impressions (campaign to date)", k(ads.imp)], ["Clicks", ads.clk.toLocaleString("en-IN")], ["CTR", `${ads.ctr.toFixed(2)}%`], ["Delivered value", `৳${Math.round(ads.rev).toLocaleString("en-IN")}`], ["Effective RPM", `৳${ads.rpm.toFixed(2)}`]] as [string, string][]).map(([n, v]) => <tr key={n}><td className={td}>{n}</td><td className={cx(td, "text-right tabular-nums")}>{v}</td></tr>)}
        </tbody></table>
        <footer className="mt-8 flex justify-between border-t border-slate-200 pt-3 text-xs text-slate-500"><span>Generated {new Date().toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short" })}</span><span className="font-semibold text-[#D40000]">truenews.press</span></footer>
      </Paper>
    </div>
  );
}

export function ComparisonReport() {
  return <ClientOnly><ComparisonReportInner /></ClientOnly>;
}

function ComparisonReportInner() {
  const arts = useCollection("articles");
  const now = iso(new Date()).slice(0, 7);
  const prevMonth = addDays(`${now}-01`, -1).slice(0, 7);
  const [a, setA] = useState(prevMonth);
  const [b, setB] = useState(now);
  const end = (m: string) => addDays(addDays(`${m}-01`, 32).slice(0, 8) + "01", -1);
  const pa = sampleAnalytics(`monthly:${a}-01`, Number(end(a).slice(8)));
  const pb = sampleAnalytics(`monthly:${b}-01`, Number(end(b).slice(8)));
  const all = arts.rows ?? [];
  const pubCount = (m: string) => all.filter((x) => PUB.test(String(x.status)) && pubDay(x).slice(0, 7) === m).length;
  const name = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
  const file = `TrueNews_Monthly_Comparison_${name(a).replace(" ", "_")}_vs_${name(b).replace(" ", "_")}`;
  const kp: [string, number, number, (n: number) => string][] = [
    ["Active users", pa.kpis.activeUsers, pb.kpis.activeUsers, k], ["New users", pa.kpis.newUsers, pb.kpis.newUsers, k], ["Sessions", pa.kpis.sessions, pb.kpis.sessions, k], ["Views (page views)", pa.kpis.views, pb.kpis.views, k],
    ["Published articles", pubCount(a), pubCount(b), (n) => n.toLocaleString("en-IN")], ["Engagement rate", pa.kpis.engagement, pb.kpis.engagement, (n) => `${(n * 100).toFixed(1)}%`], ["Average engagement time", pa.kpis.avgTime, pb.kpis.avgTime, (n) => `${n}s`],
  ];
  const tA = topStories(all, `${a}-01`, end(a));
  const tB = topStories(all, `${b}-01`, end(b));
  const merged = (x: [string, number][], y: [string, number][]) => x.map(([n, v]) => [n, v, y.find((z) => z[0] === n)?.[1] ?? 0] as [string, number, number]);
  const Top = ({ list, m }: { list: Rec[]; m: string }) => (
    <div><p className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-500">{name(m)}</p>
      {list.length ? <table className="w-full text-sm"><thead><tr><th className={cx(th, "w-8")}>#</th><th className={th}>Article</th><th className={cx(th, "text-right")}>Views</th></tr></thead><tbody>{list.map((x, i) => <tr key={x.id}><td className={td}>{i + 1}</td><td className={td}>{String(x.title)}</td><td className={cx(td, "text-right tabular-nums")}>{Number(x.views ?? 0).toLocaleString("en-IN")}</td></tr>)}</tbody></table> : <p className="text-sm text-slate-500">No stories published.</p>}
    </div>
  );
  const Compare = ({ title, rows }: { title: string; rows: [string, number, number][] }) => (
    <><H>{title}</H><table className="w-full text-sm"><thead><tr><th className={th}>{title.split(" ")[0]}</th><th className={cx(th, "text-right")}>{name(a)}</th><th className={cx(th, "text-right")}>{name(b)}</th><th className={cx(th, "text-right")}>Change</th></tr></thead><tbody>{rows.map(([n, x, y]) => <tr key={n}><td className={td}>{n}</td><td className={cx(td, "text-right tabular-nums")}>{x.toLocaleString("en-IN")}</td><td className={cx(td, "text-right tabular-nums")}>{y.toLocaleString("en-IN")}</td><td className={cx(td, "text-right")}><Delta a={x} b={y} /></td></tr>)}</tbody></table></>
  );
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl bg-slate-900 px-4 py-3 text-sm text-white print:hidden">
        <span>Preview — <b className="text-red-300">{file}.pdf</b></span>
        <span className="ml-auto">Month A</span><input type="month" aria-label="Month A" className="rounded-lg bg-slate-800 px-2 py-1" value={a} onChange={(e) => setA(e.target.value)} />
        <span>vs Month B</span><input type="month" aria-label="Month B" className="rounded-lg bg-slate-800 px-2 py-1" value={b} onChange={(e) => setB(e.target.value)} />
        <Button tone="danger" icon="Download" onClick={() => printAs(file)}>Download PDF</Button>
      </div>
      <div className="mb-3 print:hidden"><Notice>Audience, traffic and device figures are sample numbers until Google Analytics 4 is connected.</Notice></div>
      <Paper>
        <ReportHead title="Monthly comparison report" right={`${name(a)} vs ${name(b)}`} sub="Website performance — Month A vs Month B" />
        <H>Audience overview & executive summary</H>
        <table className="w-full text-sm"><thead><tr><th className={th}>KPI</th><th className={cx(th, "text-right")}>{name(a)}</th><th className={cx(th, "text-right")}>{name(b)}</th><th className={cx(th, "text-right")}>Change</th></tr></thead>
          <tbody>{kp.map(([n, x, y, f]) => <tr key={n}><td className={td}>{n}</td><td className={cx(td, "text-right tabular-nums")}>{f(x)}</td><td className={cx(td, "text-right tabular-nums")}>{f(y)}</td><td className={cx(td, "text-right")}><Delta a={x} b={y} /></td></tr>)}</tbody></table>
        <H>Top 20 most viewed articles</H>
        <div className="grid gap-6 md:grid-cols-2 print:grid-cols-2"><Top list={tA} m={a} /><Top list={tB} m={b} /></div>
        <Compare title="Traffic sources" rows={merged(pa.sources, pb.sources)} />
        <Compare title="Device breakdown" rows={merged(pa.devices, pb.devices)} />
        <Compare title="Top countries" rows={merged(pa.countries.slice(0, 6), pb.countries)} />
        <footer className="mt-8 flex justify-between border-t border-slate-200 pt-3 text-xs text-slate-500"><span>Generated {new Date().toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short" })}</span><span className="font-semibold text-[#D40000]">truenews.press</span></footer>
      </Paper>
    </div>
  );
}

export function ReportsHome() {
  const items: [string, string, string, string][] = [
    ["/admin/reports/tasks", "ClipboardCheck", "Task report", "Stories created by each person in a period."],
    ["/admin/reports/hits", "Filter", "Hit report", "Story hits per user per month, with Google Analytics import."],
    ["/admin/reports/daily", "FileText", "Daily report", "Website performance for one day, as a PDF."],
    ["/admin/reports/monthly", "FileText", "Monthly report", "Website performance for a month, as a PDF."],
    ["/admin/reports/comparison", "Scale", "Monthly comparison", "Month A versus Month B, side by side."],
  ];
  return (
    <div>
      <PageHeader title="Reports" icon="BarChart3" sub="Newsroom output, hits and website performance." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map(([href, ic, t, d]) => <a key={href} href={href} className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-4 hover:border-primary"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary-ink"><Icon name={ic} size={18} /></span><span><b>{t}</b><span className="block text-sm text-slate-600">{d}</span></span></a>)}
      </div>
    </div>
  );
}


