"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useCollection } from "@/lib/store/client";
import { Icon } from "./icons";
import { Bar, Card, PhaseBadge, Pill, Table, btn, cx, input, toneFor } from "./ui";

const COLUMNS = ["Draft", "Submitted", "Under review", "Fact checking", "Legal review", "Approved", "Scheduled", "Published"];

export function WorkflowBoard() {
  const { rows, update } = useCollection("articles");
  const [edition, setEdition] = useState("all");
  const cards = (rows ?? []).filter((a) => COLUMNS.includes(String(a.status)) && (edition === "all" || a.edition === edition));
  const move = (id: string, status: string, dir: 1 | -1) => update(id, { status: COLUMNS[Math.min(COLUMNS.length - 1, Math.max(0, COLUMNS.indexOf(status) + dir))] });
  return (
    <div>
      <div className="mb-4 flex gap-2">
        {[["all", "Both editions"], ["bn", "বাংলা"], ["en", "English"]].map(([k, l]) => (
          <button key={k} type="button" onClick={() => setEdition(k)} className={cx("rounded-full px-3 py-1.5 text-sm", edition === k ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-600")}>{l}</button>
        ))}
      </div>
      <div className="scroll-x -mx-4 px-4 pb-2 lg:mx-0 lg:px-0">
        <div className="grid w-max grid-flow-col gap-3" style={{ gridAutoColumns: "16rem" }}>
          {COLUMNS.map((col) => {
            const list = cards.filter((c) => c.status === col);
            return (
              <section key={col} className={cx("rounded-2xl border p-2.5", col === "Legal review" ? "border-red-200 bg-red-50/40" : "border-slate-200 bg-slate-100/60")}>
                <h2 className="flex items-center justify-between px-1.5 pb-2 text-sm font-semibold text-slate-700">{col}<span className="rounded-full bg-white px-2 text-xs text-slate-500">{list.length}</span></h2>
                <ul className="grid gap-2">
                  {list.map((s) => (
                    <li key={s.id} className="rounded-xl border border-slate-200 bg-white p-3 text-sm shadow-sm">
                      <Link href={`/admin/articles/${s.id}`} className="font-medium text-slate-900 hover:text-primary-ink" lang={String(s.edition)}>{String(s.title)}</Link>
                      <div className="mt-1 text-xs text-slate-500">{String(s.author ?? "")} · {String(s.edition).toUpperCase()}</div>
                      {Array.isArray(s.flags) && s.flags.length > 0 && <div className="mt-1.5 flex flex-wrap gap-1">{(s.flags as string[]).map((f) => <Pill key={f} tone="bad">{f}</Pill>)}</div>}
                      <div className="mt-2 flex justify-between">
                        <button type="button" onClick={() => move(s.id, col, -1)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100" aria-label={`Move ${s.title} back`}><Icon name="ChevronLeft" size={16} /></button>
                        <button type="button" onClick={() => move(s.id, col, 1)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100" aria-label={`Move ${s.title} forward`}><Icon name="ChevronRight" size={16} /></button>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}

type Slot = { name: string; mode: "Pinned" | "Automatic"; story: string };

export function HomepageCuration() {
  const { rows } = useCollection("articles");
  const breaking = useCollection("breaking");
  const stories = (rows ?? []).filter((a) => a.edition === "bn" && /Published|Updated|Corrected/.test(String(a.status))).map((a) => String(a.title));
  const [slots, setSlots] = useState<Slot[]>([
    { name: "Lead", mode: "Pinned", story: "" }, { name: "Top story 1", mode: "Automatic", story: "" }, { name: "Top story 2", mode: "Automatic", story: "" },
    { name: "Editor's choice", mode: "Pinned", story: "" }, { name: "Fact Check strip", mode: "Automatic", story: "Latest 3 fact checks" }, { name: "True News TV strip", mode: "Automatic", story: "Latest episode per show" },
  ]);
  const [emergency, setEmergency] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const live = (breaking.rows ?? []).filter((b) => b.state === "Live");
  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_22rem]">
      <Card title="Bangla homepage slots" action={<span className="text-xs text-slate-500">Automatic slots fall back to the latest eligible story</span>}>
        <Table head={["Slot", "Mode", "Story"]} rows={slots.map((s, i) => [
          <b key="n">{s.name}</b>,
          <select key="m" aria-label={`${s.name} mode`} className={cx(input, "w-36")} value={s.mode} onChange={(e) => setSlots((x) => x.map((y, j) => (j === i ? { ...y, mode: e.target.value as Slot["mode"] } : y)))}><option>Pinned</option><option>Automatic</option></select>,
          s.mode === "Pinned" && i < 4 ? (
            <select key="s" aria-label={`${s.name} story`} className={cx(input, "font-bn")} value={s.story || stories[i] || ""} onChange={(e) => setSlots((x) => x.map((y, j) => (j === i ? { ...y, story: e.target.value } : y)))}>{stories.map((st) => <option key={st}>{st}</option>)}</select>
          ) : <span key="s" className="font-bn text-slate-500">{s.story || stories[i] || "Latest eligible story"}</span>,
        ])} />
        <p className="mt-3 text-xs text-slate-500">Changes are versioned: 10:15 lead pinned by Shift-in-charge · 08:00 scheduled swap · 06:00 morning layout.</p>
      </Card>
      <div className="grid content-start gap-4">
        <Card title="Breaking banners" action={<Link href="/admin/breaking" className="text-sm text-primary-ink hover:underline">Manage</Link>}>
          {live.length === 0 ? <p className="text-sm text-slate-500">No live banner.</p> : live.map((b) => <p key={b.id} className="mb-2 rounded-xl bg-[#D40000] px-3 py-2 font-bn text-sm font-semibold text-white">{b.priority === "Breaking" ? "ব্রেকিং" : "চলমান"}: {String(b.headline)}</p>)}
        </Card>
        <Card title="Emergency homepage mode">
          <p className="text-sm text-slate-500">A lightweight, pre-approved layout for disasters, national emergencies or a DDoS, with a site-wide notice.</p>
          {!emergency ? (
            <div className="mt-3 grid gap-2">
              <label className="flex items-center gap-2 text-sm"><input id="em-confirm" type="checkbox" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} />I am the Shift-in-charge or Editor-in-Chief</label>
              <button type="button" disabled={!confirm} onClick={() => setEmergency(true)} className="rounded-xl bg-red-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-40">Switch on emergency mode</button>
            </div>
          ) : (
            <div className="mt-3 grid gap-2"><Pill tone="bad">Emergency mode ON</Pill><button type="button" onClick={() => { setEmergency(false); setConfirm(false); }} className={btn.secondary}>Switch off</button></div>
          )}
        </Card>
      </div>
    </div>
  );
}

export function DistributionPanel() {
  const social = useCollection("social-posts");
  const push = useCollection("push");
  const [form, setForm] = useState({ title: "", audience: "All Bangla readers", checked: false });
  const sentThisHour = (push.rows ?? []).filter((p) => p.status === "Sent" && Date.now() - new Date(String(p.sentAt)).getTime() < 3600_000).length;
  const cap = 4;
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <Card title="Social queue" phase="P2" action={<Link href="/admin/social-posts" className="text-sm text-primary-ink hover:underline">All posts</Link>}>
        <ul className="grid gap-2">
          {(social.rows ?? []).slice(0, 6).map((q) => (
            <li key={q.id} className="rounded-xl border border-slate-200 p-3 text-sm">
              <div className="flex items-center justify-between"><b>{String(q.platform)}</b><Pill tone={toneFor(String(q.status))}>{String(q.status)}</Pill></div>
              <p className="mt-1 font-bn">{String(q.text)}</p>
              <p className="mt-1 font-mono text-xs text-slate-400">utm_campaign={String(q.utm || "social")}</p>
              {q.status === "Awaiting approval" && (
                <div className="mt-2 flex gap-2">
                  <button type="button" className={btn.primary} onClick={() => social.update(q.id, { status: "Published" })}>Approve & post</button>
                  <button type="button" className={btn.secondary} onClick={() => social.update(q.id, { status: "Rejected" })}>Reject</button>
                </div>
              )}
              {q.status === "Failed" && <button type="button" className={cx(btn.secondary, "mt-2")} onClick={() => social.update(q.id, { status: "Scheduled" })}>Retry</button>}
            </li>
          ))}
        </ul>
      </Card>
      <div className="grid content-start gap-4">
        <Card title="Send a push alert" phase="P2" action={<span className="text-xs text-slate-500">Always sent by a person</span>}>
          <label htmlFor="push-title" className="mb-1 block text-sm font-medium">Alert text</label>
          <input id="push-title" className={cx(input, "font-bn")} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="ব্রেকিং: …" />
          <label htmlFor="push-aud" className="mb-1 mt-3 block text-sm font-medium">Audience</label>
          <select id="push-aud" className={input} value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value })}>
            {["All Bangla readers", "All English readers", "District: Patuakhali", "District: Bhola", "Topic: Fact Check", "Topic: Sports"].map((x) => <option key={x}>{x}</option>)}
          </select>
          <div className="mt-3 rounded-2xl bg-slate-900 p-3 text-white"><div className="text-xs text-white/60">Preview · True News</div><div className="font-bn font-semibold">{form.title || "Alert text appears here"}</div></div>
          <label className="mt-3 flex items-center gap-2 text-sm"><input id="push-check" type="checkbox" checked={form.checked} onChange={(e) => setForm({ ...form, checked: e.target.checked })} />I have checked the preview and audience</label>
          <button type="button" disabled={!form.checked || !form.title || sentThisHour >= cap} className={cx(btn.primary, "mt-3")}
            onClick={async () => { await push.create({ title: form.title, audience: form.audience, sentAt: new Date().toISOString(), status: "Sent", ctr: 0, sentBy: "You" }); setForm({ ...form, title: "", checked: false }); }}>
            <Icon name="Send" size={15} />Send push
          </button>
          <p className="mt-2 text-xs text-slate-500">{sentThisHour} of {cap} alerts used this hour · quiet hours 00:00–06:00 except emergencies</p>
        </Card>
        <Card title="Recent alerts" action={<Link href="/admin/push" className="text-sm text-primary-ink hover:underline">All alerts</Link>}>
          <Table head={["Alert", "Audience", "Status", "CTR"]} rows={(push.rows ?? []).slice(0, 5).map((p) => [<span key="t" className="font-bn">{String(p.title)}</span>, String(p.audience), <Pill key="s" tone={toneFor(String(p.status))}>{String(p.status)}</Pill>, `${p.ctr ?? 0}%`])} />
        </Card>
      </div>
    </div>
  );
}

export function AutomationPanel() {
  const wf = useCollection("workflows");
  const runs = useCollection("workflow-runs");
  const [stopped, setStopped] = useState(false);
  const budgets = [
    { name: "AI providers (via gateway)", used: 4200, cap: 15000 },
    { name: "Speech-to-text & OCR", used: 1800, cap: 6000 },
    { name: "Email & push services", used: 2600, cap: 5000 },
  ];
  return (
    <div className="grid gap-4">
      <div className={cx("flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-5", stopped ? "border-red-300 bg-red-50" : "border-slate-200 bg-white")}>
        <div>
          <h2 className="font-semibold">Global emergency stop</h2>
          <p className="text-sm text-slate-500">Pauses every outbound automation: social posts, push, email and CRM sequences. Native publishing keeps working.</p>
        </div>
        <button type="button" aria-pressed={stopped} onClick={() => setStopped((s) => !s)} className={cx("rounded-xl px-4 py-2 font-semibold", stopped ? "bg-slate-900 text-white" : "bg-red-600 text-white")}>{stopped ? "Resume automations" : "Stop all outbound automations"}</button>
      </div>
      <Card title="Automation registry" action={<Link href="/admin/workflows" className="text-sm text-primary-ink hover:underline">Edit workflows</Link>}>
        <Table head={["Workflow", "Phase", "Level", "Trigger", "Owner", "Success", "Status", ""]} rows={(wf.rows ?? []).map((a) => {
          const outbound = /distribution|crm|alert|briefing/i.test(String(a.name));
          const status = stopped && outbound ? "Paused (emergency stop)" : String(a.status);
          return [
            <Link key="n" href={`/admin/workflows/${a.id}`} className="font-medium hover:text-primary-ink">{String(a.name)}</Link>, <PhaseBadge key="p" phase={a.phase as "P1"} short />, <span key="l" className="font-mono text-xs">{String(a.level)}</span>,
            String(a.trigger), String(a.owner), `${a.successRate}%`, <Pill key="s" tone={toneFor(status)}>{status}</Pill>,
            <button key="b" type="button" className={btn.ghost} onClick={() => wf.update(a.id, { status: a.status === "Paused" ? "Active" : "Paused" })}>{a.status === "Paused" ? "Resume" : "Pause"}</button>,
          ];
        })} />
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Monthly spending caps" phase="P2">
          <ul className="grid gap-3">
            {budgets.map((b) => (
              <li key={b.name} className="text-sm">
                <div className="mb-1 flex justify-between"><span>{b.name}</span><span className="font-mono">৳{b.used.toLocaleString("en-IN")} / ৳{b.cap.toLocaleString("en-IN")}</span></div>
                <Bar value={b.used} max={b.cap} tone={b.used / b.cap > 0.8 ? "bg-red-500" : b.used / b.cap > 0.5 ? "bg-amber-500" : "bg-emerald-500"} />
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-slate-500">Alerts at 50%, 80% and 100%. At 100% the workflow pauses until its owner raises the cap.</p>
        </Card>
        <Card title="Recent runs" action={<Link href="/admin/workflow-runs" className="text-sm text-primary-ink hover:underline">All runs</Link>}>
          <Table head={["Workflow", "Result", "ms"]} rows={(runs.rows ?? []).slice(0, 6).map((r) => [String(r.workflow), <Pill key="r" tone={toneFor(String(r.result))}>{String(r.result)}</Pill>, Number(r.durationMs).toLocaleString("en-IN")])} />
        </Card>
      </div>
      <Card title="Maximum automation level by type of action">
        <Table head={["Type of action", "Max level"]} rows={[
          ["Mechanical processing (images, sitemaps, cache, backups)", "L4"], ["Structured data feeds with source, timestamp and fallback", "L4"],
          ["Distribution of approved content", "L3 → L4 on evidence"], ["Push notifications and breaking alerts", "L3 (always a person)"],
          ["AI-generated text, translation, captions", "L2 (suggestions)"], ["Publishing original journalism; corrections; retractions", "L3"],
          ["Money: invoices, refunds, payroll, ad spend", "L2 drafts, L3 approval"], ["People decisions", "L1"],
        ]} />
      </Card>
    </div>
  );
}

type PlanData = {
  modules: { n: number; name: string; part: string; must: string; should: string; later: string }[];
  automationAreas: { n: number; name: string; part: string; must: string; should: string; later: string }[];
  backlog: { id: string; phase: string; area: string; feature: string; source: string; value: string; depends: string; effort: string; trigger: string }[];
};

export function RoadmapExplorer({ data }: { data: PlanData }) {
  const [tab, setTab] = useState<"modules" | "automation" | "backlog">("modules");
  const [q, setQ] = useState("");
  const [phase, setPhase] = useState("all");
  const n = (s: string) => s.toLowerCase();
  const cov = tab === "modules" ? data.modules : data.automationAreas;
  const covRows = useMemo(() => cov.filter((m) => !q || n(JSON.stringify(m)).includes(n(q))), [cov, q]);
  const blRows = useMemo(() => data.backlog.filter((b) => (phase === "all" || b.phase === phase) && (!q || n(JSON.stringify(b)).includes(n(q)))), [data.backlog, phase, q]);
  const tabBtn = (k: typeof tab, label: string) => (
    <button type="button" onClick={() => setTab(k)} aria-pressed={tab === k} className={cx("rounded-full px-3.5 py-1.5 text-sm font-medium", tab === k ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-600")}>{label}</button>
  );
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {tabBtn("modules", `Feature modules (${data.modules.length})`)}
        {tabBtn("automation", `Automation areas (${data.automationAreas.length})`)}
        {tabBtn("backlog", `Backlog (${data.backlog.length})`)}
        {tab === "backlog" && (
          <select id="rm-phase" aria-label="Phase" className={cx(input, "w-40")} value={phase} onChange={(e) => setPhase(e.target.value)}>
            <option value="all">All phases</option><option value="P1">Must-have</option><option value="P2">Should-have</option><option value="P3">Later</option>
          </select>
        )}
        <label htmlFor="rm-q" className="sr-only">Search</label>
        <input id="rm-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search, e.g. bKash, push, district" className={cx(input, "min-w-0 flex-1")} />
      </div>
      {tab !== "backlog" ? (
        <div className="grid gap-3">
          {covRows.map((m) => (
            <article key={`${m.part}-${m.n}`} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="flex flex-wrap items-baseline gap-2 border-b border-slate-100 bg-slate-50 px-4 py-2.5">
                <span className="font-mono text-sm font-semibold text-primary-ink">§{m.n}</span>
                <h3 className="font-semibold">{m.name}</h3>
                <span className="text-xs text-slate-500">{m.part}</span>
              </div>
              <div className="grid md:grid-cols-3">
                {([["P1", m.must], ["P2", m.should], ["P3", m.later]] as const).map(([p, txt]) => (
                  <div key={p} className="border-slate-100 p-4 text-sm md:border-l md:first:border-l-0">
                    <PhaseBadge phase={p} />
                    <p className={cx("mt-1.5", txt === "—" && "text-slate-400")}>{txt === "—" ? "Nothing in this phase" : txt}</p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Card>
          <p className="mb-2 font-mono text-xs text-slate-400">{blRows.length} items</p>
          <Table head={["ID", "Phase", "Feature", "Source", "Value", "Effort", "Depends on"]} rows={blRows.map((b) => [
            <span key="i" className="whitespace-nowrap font-mono text-xs font-semibold">{b.id}</span>, <PhaseBadge key="p" phase={b.phase as "P1"} short />,
            <span key="f">{b.feature}{b.trigger && <span className="mt-1 block text-xs text-slate-500">Starts when: {b.trigger}</span>}</span>,
            <span key="s" className="whitespace-nowrap font-mono text-xs">{b.source}</span>, b.value, b.effort, <span key="d" className="font-mono text-xs">{b.depends}</span>,
          ])} />
        </Card>
      )}
    </div>
  );
}
