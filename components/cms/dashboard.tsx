"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { delivered, readCounters, spend } from "@/lib/ads/engine";
import { useCollection } from "@/lib/store/client";
import { Icon } from "./icons";
import { Bar, Card, PageHeader, Pill, Stat, cx, fmtDT, money, toneFor, usd } from "./ui";

const PUB = /Published|Updated|Corrected/;
const REVIEW = ["Submitted", "Under review", "Fact checking", "Legal review"];

function days(n: number) {
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) out.push(new Date(Date.now() - i * 86400000).toISOString().slice(0, 10));
  return out;
}

export function Dashboard() {
  const arts = useCollection("articles");
  const jobs = useCollection("ai-jobs");
  const comments = useCollection("comments");
  const campaigns = useCollection("ad-campaigns");
  const runs = useCollection("pipeline-runs");
  const pipelines = useCollection("pipelines");
  const subs = useCollection("subscribers");
  const [now, setNow] = useState<Date | null>(null);
  const [counters, setCounters] = useState({});
  useEffect(() => { setNow(new Date()); setCounters(readCounters()); }, []);
  const a = arts.rows ?? [];
  const day = now?.toISOString().slice(0, 10) ?? "";
  const pubDate = (x: (typeof a)[number]) => String(x.publishAt || x.updatedAt).slice(0, 10);
  const todayPub = a.filter((x) => PUB.test(String(x.status)) && pubDate(x) === day);
  const waiting = a.filter((x) => REVIEW.includes(String(x.status)));
  const aiToday = (jobs.rows ?? []).filter((j) => String(j.createdAt).slice(0, 10) === day);
  const direct = (campaigns.rows ?? []).filter((c) => c.priority !== "House");
  const adRevenue = direct.reduce((n, c) => n + spend(c, counters), 0);
  const series = useMemo(() => days(7).map((d) => {
    const pub = a.filter((x) => PUB.test(String(x.status)) && pubDate(x) === d);
    return { d, ai: pub.filter((x) => x.aiAssisted || x.origin === "ai").length, human: pub.filter((x) => !(x.aiAssisted || x.origin === "ai")).length };
  }), [a]);
  const peak = Math.max(1, ...series.map((s) => s.ai + s.human));

  return (
    <div>
      <PageHeader title="Dashboard" icon="LayoutDashboard" sub={`Newsroom overview${now ? ` · ${now.toLocaleDateString("en-GB", { timeZone: "Asia/Dhaka", weekday: "long", day: "numeric", month: "long", year: "numeric" })}` : ""}`}
        actions={<>
          <Link href="/admin/ai/writer" className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-primary px-3.5 py-2 text-sm font-medium text-white"><Icon name="Wand2" size={15} />Write with AI</Link>
          <Link href="/admin/ai/autopilot" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"><Icon name="Rocket" size={15} />Autopilot</Link>
        </>} />
      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <Stat label="Published today" value={todayPub.length} note={`${todayPub.filter((x) => x.aiAssisted || x.origin === "ai").length} AI-assisted`} icon="Newspaper" tone="good" />
        <Stat label="Waiting for review" value={waiting.length} note={`${waiting.filter((x) => x.status === "Legal review").length} in legal review`} icon="Columns3" tone={waiting.length ? "warn" : "good"} />
        <Stat label="AI requests today" value={aiToday.length} note={`${usd(aiToday.reduce((n, j) => n + Number(j.cost ?? 0), 0))} spent`} icon="Sparkles" tone="ai" />
        <Stat label="Ad revenue (live flights)" value={money(adRevenue)} note={`${direct.filter((c) => c.status === "Live").length} live campaigns`} icon="Megaphone" />
        <Stat label="Comments to moderate" value={(comments.rows ?? []).filter((c) => c.status === "Pending" || c.status === "Flagged").length} icon="MessagesSquare" tone="warn" />
        <Stat label="Newsletter subscribers" value={(subs.rows ?? []).filter((s) => s.status === "Subscribed").length.toLocaleString()} note="confirmed sign-ups" icon="Users" />
      </div>

      <DeskOverview />

      <div className="grid gap-5 2xl:grid-cols-[1.5fr_1fr]">
        <Card title="Stories published per day" action={<span className="flex items-center gap-3 text-xs text-slate-500"><span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-sm bg-primary" />Newsroom</span><span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-sm bg-violet-500" />AI-assisted</span></span>}>
          <div className="flex h-48 items-end gap-3">
            {series.map((s) => (
              <div key={s.d} className="flex flex-1 flex-col items-center gap-1.5">
                <div className="flex w-full max-w-[3.5rem] flex-1 flex-col justify-end overflow-hidden rounded-lg bg-slate-50">
                  <div className="bg-violet-500" style={{ height: `${(s.ai / peak) * 100}%` }} title={`${s.ai} AI-assisted`} />
                  <div className="bg-primary" style={{ height: `${(s.human / peak) * 100}%` }} title={`${s.human} newsroom`} />
                </div>
                <span className="text-xs tabular-nums text-slate-500">{s.ai + s.human}</span>
                <span className="text-[0.7rem] text-slate-400">{new Date(s.d).toLocaleDateString("en-GB", { weekday: "short" })}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card title="Waiting for review" action={<Link href="/admin/queue" className="text-sm text-primary-ink hover:underline">Approval queue</Link>}>
          <ul className="grid gap-2">
            {waiting.slice(0, 6).map((x) => (
              <li key={x.id}><Link href={`/admin/stories/${x.id}`} className="flex items-center justify-between gap-3 rounded-xl px-2 py-1.5 hover:bg-slate-50"><span className={cx("min-w-0 truncate text-sm", x.edition === "bn" && "font-bn")}>{(x.aiAssisted || x.origin === "ai") && <Icon name="Sparkles" size={13} className="mr-1 inline text-violet-500" />}{String(x.title)}</span><Pill tone={toneFor(String(x.status))}>{String(x.status)}</Pill></Link></li>
            ))}
            {!waiting.length && <li className="text-sm text-slate-500">Nothing waiting.</li>}
          </ul>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card title="AI activity" action={<Link href="/admin/ai-jobs" className="text-sm text-primary-ink hover:underline">All</Link>}>
          <ul className="grid gap-2 text-sm">
            {(jobs.rows ?? []).slice(0, 7).map((j) => (
              <li key={j.id} className="flex items-start justify-between gap-2">
                <span className="min-w-0"><span className="line-clamp-1">{String(j.title)}</span><span className="text-xs text-slate-500">{String(j.provider)} · {fmtDT(j.createdAt)} · {usd(Number(j.cost ?? 0))}</span></span>
                <Pill tone={toneFor(String(j.status))}>{String(j.status)}</Pill>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Autopilot" action={<Link href="/admin/ai/autopilot" className="text-sm text-primary-ink hover:underline">Open</Link>}>
          <p className="text-sm text-slate-600">{(pipelines.rows ?? []).filter((p) => p.status === "Active").length} pipelines active</p>
          <ul className="mt-2 grid gap-2 text-sm">
            {(runs.rows ?? []).slice(0, 5).map((r) => (
              <li key={r.id} className="rounded-lg bg-slate-50 px-3 py-1.5"><span className="line-clamp-1">{String(r.summary)}</span><span className="flex items-center gap-2 text-xs text-slate-500"><Pill tone={toneFor(String(r.status))}>{String(r.status)}</Pill>{fmtDT(r.startedAt)}</span></li>
            ))}
          </ul>
        </Card>
        <Card title="Ad delivery" action={<Link href="/admin/ads" className="text-sm text-primary-ink hover:underline">Ads</Link>}>
          <ul className="grid gap-3 text-sm">
            {direct.filter((c) => c.status === "Live").slice(0, 4).map((c) => (
              <li key={c.id}><div className="flex justify-between gap-2"><span className="truncate">{String(c.name)}</span><span className="tabular-nums text-slate-500">{money(spend(c, counters))}</span></div><Bar className="mt-1" value={delivered(c, counters)} max={Number(c.goal) || 1} tone="bg-mint" /></li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

export function Analytics() {
  const arts = useCollection("articles");
  const experiments = useCollection("experiments");
  const [live, setLive] = useState(0);
  useEffect(() => {
    const base = 1800 + Math.round(Math.random() * 600);
    setLive(base);
    const t = setInterval(() => setLive((x) => Math.max(400, x + Math.round((Math.random() - 0.45) * 60))), 3000);
    return () => clearInterval(t);
  }, []);
  const a = (arts.rows ?? []).filter((x) => PUB.test(String(x.status)));
  const top = [...a].sort((x, y) => Number(y.views ?? 0) - Number(x.views ?? 0)).slice(0, 10);
  const aiArts = a.filter((x) => x.aiAssisted || x.origin === "ai");
  const avg = (xs: typeof a) => (xs.length ? Math.round(xs.reduce((n, x) => n + Number(x.views ?? 0), 0) / xs.length) : 0);
  const sources: [string, number][] = [["Google Search", 38], ["Facebook", 27], ["Direct", 16], ["Google News / Discover", 9], ["Newsletter", 5], ["Push alerts", 3], ["Other", 2]];
  const bySection = Object.entries(a.reduce<Record<string, number>>((m, x) => ((m[String(x.section)] = (m[String(x.section)] ?? 0) + Number(x.views ?? 0)), m), {})).sort((x, y) => y[1] - x[1]).slice(0, 8);
  return (
    <div>
      <PageHeader title="Analytics" icon="BarChart3" sub="Readers, stories and channels. Sample numbers until an analytics source is connected (GA4, Plausible or your own events table)." />
      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Readers right now" value={<span className="flex items-center gap-2">{live.toLocaleString()}<span className="h-2.5 w-2.5 animate-pulse rounded-full bg-mint motion-reduce:animate-none" /></span>} note="updates every few seconds" icon="Activity" tone="good" />
        <Stat label="Page views (stories)" value={a.reduce((n, x) => n + Number(x.views ?? 0), 0).toLocaleString()} icon="Eye" />
        <Stat label="Avg views, AI-assisted" value={avg(aiArts).toLocaleString()} note={`${aiArts.length} stories`} icon="Sparkles" tone="ai" />
        <Stat label="Avg views, newsroom" value={avg(a.filter((x) => !aiArts.includes(x))).toLocaleString()} icon="Newspaper" />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <Card title="Top stories">
          <ol className="grid gap-2 text-sm">{top.map((x, i) => <li key={x.id} className="flex items-center gap-3"><span className="w-5 font-bold text-slate-400">{i + 1}</span><Link href={`/admin/stories/${x.id}`} className={cx("min-w-0 flex-1 truncate hover:text-primary-ink", x.edition === "bn" && "font-bn")}>{String(x.title)}</Link><span className="tabular-nums text-slate-500">{Number(x.views ?? 0).toLocaleString()}</span></li>)}</ol>
        </Card>
        <div className="grid content-start gap-5">
          <Card title="Where readers come from">
            <ul className="grid gap-2 text-sm">{sources.map(([k, v]) => <li key={k} className="flex items-center gap-3"><span className="w-40 truncate">{k}</span><Bar value={v} max={40} /><span className="w-10 text-right tabular-nums">{v}%</span></li>)}</ul>
          </Card>
          <Card title="Views by section">
            <ul className="grid gap-2 text-sm">{bySection.map(([k, v]) => <li key={k} className="flex items-center gap-3"><span className="w-28 truncate">{k}</span><Bar value={v} max={bySection[0]?.[1] || 1} tone="bg-mint" /><span className="w-16 text-right tabular-nums">{v.toLocaleString()}</span></li>)}</ul>
          </Card>
          <Card title="Headline tests" action={<Link href="/admin/experiments" className="text-sm text-primary-ink hover:underline">All</Link>}>
            <ul className="grid gap-2 text-sm">{(experiments.rows ?? []).slice(0, 4).map((e) => <li key={e.id} className="flex items-center justify-between gap-2"><span className="truncate">{String(e.name ?? e.title ?? e.id)}</span><Pill tone={toneFor(String(e.status ?? ""))}>{String(e.status ?? "")}</Pill></li>)}</ul>
          </Card>
        </div>
      </div>
    </div>
  );
}


const DONUT = ["#2563EB", "#D40000", "#16A34A", "#7C3AED", "#D97706", "#0891B2", "#DB2777", "#4B5563", "#65A30D", "#0EA5E9", "#F97316", "#64748B", "#A855F7", "#14B8A6"];

/** Users, live breaking items, today's stories and hits, and stories by category for a period. */
function DeskOverview() {
  const arts = useCollection("articles");
  const staff = useCollection("staff");
  const breaking = useCollection("breaking");
  const scrolls = useCollection("scrolls");
  const [span, setSpan] = useState(0);
  const [today, setToday] = useState("");
  useEffect(() => setToday(new Date().toISOString().slice(0, 10)), []);
  const a = arts.rows ?? [];
  const pubDate = (x: (typeof a)[number]) => String(x.publishAt || x.updatedAt).slice(0, 10);
  const from = today ? new Date(Date.parse(today) - span * 86400000).toISOString().slice(0, 10) : "";
  const inSpan = a.filter((x) => PUB.test(String(x.status)) && pubDate(x) >= from && pubDate(x) <= today);
  const todays = a.filter((x) => PUB.test(String(x.status)) && pubDate(x) === today);
  const hits = todays.reduce((n, x) => n + Number(x.views ?? 0), 0);
  const activeBreaking = (breaking.rows ?? []).filter((b) => b.state === "Live").length + (scrolls.rows ?? []).filter((x) => x.type === "Breaking" && x.status === "Active").length;
  const byCat = Object.entries(inSpan.reduce<Record<string, number>>((m, x) => ({ ...m, [String(x.section)]: (m[String(x.section)] ?? 0) + 1 }), {})).sort((p, q) => q[1] - p[1]);
  const total = byCat.reduce((n, [, v]) => n + v, 0);
  let acc = 0;
  const arcs = byCat.map(([k, v], i) => {
    const start = acc / Math.max(1, total);
    acc += v;
    const end = acc / Math.max(1, total);
    const big = end - start > 0.5 ? 1 : 0;
    const p = (t: number, r: number) => [60 + r * Math.sin(2 * Math.PI * t), 60 - r * Math.cos(2 * Math.PI * t)].map((n) => n.toFixed(2)).join(" ");
    const d = total === v ? "M60 6 A54 54 0 1 1 59.99 6 L59.99 30 A30 30 0 1 0 60 30 Z" : `M${p(start, 54)} A54 54 0 ${big} 1 ${p(end, 54)} L${p(end, 30)} A30 30 0 ${big} 0 ${p(start, 30)} Z`;
    return { k, v, d, c: DONUT[i % DONUT.length] };
  });
  return (
    <div className="mb-5 grid gap-5 xl:grid-cols-[18rem_1fr]">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
        <Stat label="Total users" value={(staff.rows ?? []).filter((x) => x.status !== "Revoked").length} note="staff and correspondents" icon="Users" />
        <Stat label="Active breaking" value={activeBreaking} note={<Link href="/admin/homepage" className="underline">Manage</Link>} icon="Siren" tone={activeBreaking ? "bad" : "neutral"} />
        <Stat label="Today's news" value={todays.length} note={<Link href="/admin/posts" className="underline">Post list</Link>} icon="FileText" tone="good" />
        <Stat label="Today's hits" value={hits.toLocaleString("en-IN")} note="views of today's stories" icon="Eye" tone="info" />
      </div>
      <Card title="Stories by category" action={<select aria-label="Period" className="rounded-lg border border-slate-200 px-2 py-1 text-sm" value={span} onChange={(e) => setSpan(Number(e.target.value))}><option value={0}>Today</option><option value={6}>Last 7 days</option><option value={29}>Last 30 days</option><option value={3650}>All time</option></select>}>
        {total === 0 ? <p className="py-10 text-center text-sm text-slate-500">No stories published in this period.</p> : (
          <div className="flex flex-wrap items-center gap-6">
            <svg viewBox="0 0 120 120" className="h-48 w-48 shrink-0" role="img" aria-label={`Stories by category: ${byCat.map(([k, v]) => `${k} ${v}`).join(", ")}`}>
              {arcs.map((x) => <path key={x.k} d={x.d} fill={x.c}><title>{`${x.k}: ${x.v}`}</title></path>)}
              <text x="60" y="58" textAnchor="middle" className="fill-slate-900 text-[14px] font-bold">{total}</text>
              <text x="60" y="72" textAnchor="middle" className="fill-slate-500 text-[7px]">stories</text>
            </svg>
            <ul className="grid flex-1 gap-1.5 text-sm sm:grid-cols-2">
              {arcs.map((x) => <li key={x.k} className="flex items-center gap-2"><i className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: x.c }} /><span className="flex-1 capitalize">{x.k.replace("-", " ")}</span><span className="tabular-nums text-slate-500">{x.v} · {Math.round((x.v / total) * 100)}%</span></li>)}
            </ul>
          </div>
        )}
      </Card>
    </div>
  );
}
