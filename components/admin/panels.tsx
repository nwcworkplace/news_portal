"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Status, Story } from "@/lib/admin-data";
import { Bar, Card, PhaseBadge, Pill, Table, cx, toneFor } from "./ui";

export function ArticleTable({ items }: { items: Story[] }) {
  const [status, setStatus] = useState("all");
  const [edition, setEdition] = useState("all");
  const rows = items.filter((s) => (status === "all" || s.status === status) && (edition === "all" || s.edition === edition));
  const statuses = Array.from(new Set(items.map((s) => s.status)));
  const sel = "rounded border border-line bg-white px-2 py-1.5 text-sm";
  return (
    <Card>
      <div className="mb-3 flex flex-wrap gap-2">
        <label className="text-sm">Status <select id="flt-status" className={sel} value={status} onChange={(e) => setStatus(e.target.value)}><option value="all">All</option>{statuses.map((x) => <option key={x}>{x}</option>)}</select></label>
        <label className="text-sm">Edition <select id="flt-edition" className={sel} value={edition} onChange={(e) => setEdition(e.target.value)}><option value="all">Both</option><option value="bn">বাংলা</option><option value="en">English</option></select></label>
        <span className="ml-auto self-center font-mono text-xs text-muted">{rows.length} stories</span>
      </div>
      <Table
        head={["ID", "Headline", "Ed.", "Desk", "Author", "Status", "Flags", "Updated"]}
        rows={rows.map((s) => [
          <span key="id" className="font-mono text-xs">{s.id}</span>,
          <Link key="t" href={`/admin/articles/${s.id}`} className="font-medium hover:text-brand-ink" lang={s.edition}>{s.title}</Link>,
          s.edition.toUpperCase(),
          s.desk,
          s.author,
          <Pill key="st" tone={toneFor(s.status)}>{s.status}</Pill>,
          <span key="f" className="flex flex-wrap gap-1">{s.flags.map((f) => <Pill key={f} tone={/minor|court|investig/i.test(f) ? "bad" : "info"}>{f}</Pill>)}</span>,
          <span key="u" className="font-mono text-xs">{s.updated}{s.due ? ` · due ${s.due}` : ""}</span>,
        ])}
      />
    </Card>
  );
}

export function WorkflowBoard({ items, columns }: { items: Story[]; columns: Status[] }) {
  const [board, setBoard] = useState(items.filter((s) => columns.includes(s.status)));
  const move = (id: number, dir: 1 | -1) =>
    setBoard((b) => b.map((s) => (s.id === id ? { ...s, status: columns[Math.min(columns.length - 1, Math.max(0, columns.indexOf(s.status) + dir))] } : s)));
  return (
    <div className="scroll-x -mx-4 px-4 lg:mx-0 lg:px-0">
      <div className="grid w-max grid-flow-col gap-3" style={{ gridAutoColumns: "15rem" }}>
        {columns.map((col) => {
          const cards = board.filter((s) => s.status === col);
          return (
            <section key={col} className={cx("rounded-lg border bg-white p-2", col === "Legal review" ? "border-brand" : "border-line")}>
              <h2 className="flex items-center justify-between px-1 pb-2 text-sm font-semibold">{col}<span className="font-mono text-xs text-muted">{cards.length}</span></h2>
              <ul className="grid gap-2">
                {cards.map((s) => (
                  <li key={s.id} className="rounded border border-line bg-wash p-2 text-sm">
                    <div className="font-medium" lang={s.edition}>{s.title}</div>
                    <div className="mt-1 text-xs text-muted">{s.desk} · {s.author}</div>
                    {s.flags.length > 0 && <div className="mt-1 flex flex-wrap gap-1">{s.flags.map((f) => <Pill key={f} tone="bad">{f}</Pill>)}</div>}
                    <div className="mt-2 flex justify-between">
                      <button type="button" onClick={() => move(s.id, -1)} className="rounded px-2 text-xs hover:bg-white" aria-label={`Move ${s.title} back`}>←</button>
                      <Link href={`/admin/articles/${s.id}`} className="text-xs text-brand-ink hover:underline">Open</Link>
                      <button type="button" onClick={() => move(s.id, 1)} className="rounded px-2 text-xs hover:bg-white" aria-label={`Move ${s.title} forward`}>→</button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

type Slot = { name: string; mode: "Pinned" | "Automatic"; story: string };

export function HomepageCuration({ stories }: { stories: string[] }) {
  const [slots, setSlots] = useState<Slot[]>([
    { name: "Lead", mode: "Pinned", story: stories[0] },
    { name: "Top story 1", mode: "Automatic", story: stories[1] },
    { name: "Top story 2", mode: "Automatic", story: stories[2] },
    { name: "Editor's choice", mode: "Pinned", story: stories[3] },
    { name: "Fact Check strip", mode: "Automatic", story: "Latest 3 fact checks" },
    { name: "True News TV strip", mode: "Automatic", story: "Latest episode per show" },
  ]);
  const [banner, setBanner] = useState({ on: true, text: stories[0], priority: "Breaking", expires: "2 hours" });
  const [emergency, setEmergency] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const sel = "rounded border border-line bg-white px-2 py-1.5 text-sm";
  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_22rem]">
      <Card title="Bangla homepage slots" action={<span className="text-xs text-muted">Automatic slots fall back to the latest eligible story</span>}>
        <Table
          head={["Slot", "Mode", "Story"]}
          rows={slots.map((s, i) => [
            <b key="n">{s.name}</b>,
            <select key="m" aria-label={`${s.name} mode`} className={sel} value={s.mode} onChange={(e) => setSlots((x) => x.map((y, j) => (j === i ? { ...y, mode: e.target.value as Slot["mode"] } : y)))}>
              <option>Pinned</option><option>Automatic</option>
            </select>,
            s.mode === "Pinned" && i < 4 ? (
              <select key="s" aria-label={`${s.name} story`} className={cx(sel, "max-w-full font-bn")} value={s.story} onChange={(e) => setSlots((x) => x.map((y, j) => (j === i ? { ...y, story: e.target.value } : y)))}>
                {stories.map((st) => <option key={st}>{st}</option>)}
              </select>
            ) : <span key="s" className="font-bn text-muted">{s.story}</span>,
          ])}
        />
        <p className="mt-3 text-xs text-muted">Every change is versioned. Revision history: 10:15 lead pinned by Shift-in-charge · 08:00 scheduled swap applied · 06:00 morning layout.</p>
      </Card>
      <div className="grid content-start gap-4">
        <Card title="Breaking banner">
          <label className="flex items-center gap-2 text-sm"><input id="bn-on" type="checkbox" checked={banner.on} onChange={(e) => setBanner({ ...banner, on: e.target.checked })} />Show banner and ticker item</label>
          <label className="mt-2 block text-sm">Priority
            <select id="bn-priority" className={cx(sel, "mt-1 w-full")} value={banner.priority} onChange={(e) => setBanner({ ...banner, priority: e.target.value })}><option>Breaking</option><option>Developing</option></select>
          </label>
          <label className="mt-2 block text-sm">Expires after
            <select id="bn-expiry" className={cx(sel, "mt-1 w-full")} value={banner.expires} onChange={(e) => setBanner({ ...banner, expires: e.target.value })}><option>30 minutes</option><option>2 hours</option><option>6 hours</option></select>
          </label>
          {banner.on && <p className="mt-3 rounded bg-brand px-3 py-2 font-bn text-sm font-semibold text-white">{banner.priority === "Breaking" ? "ব্রেকিং" : "চলমান"}: {banner.text}</p>}
        </Card>
        <Card title="Emergency homepage mode">
          <p className="text-sm text-muted">A lightweight, pre-approved layout for disasters, national emergencies or a DDoS. It also switches the site-wide emergency notice on.</p>
          {!emergency ? (
            <div className="mt-3 grid gap-2">
              <label className="flex items-center gap-2 text-sm"><input id="em-confirm" type="checkbox" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} />I am the Shift-in-charge or Editor-in-Chief</label>
              <button type="button" disabled={!confirm} onClick={() => setEmergency(true)} className="rounded bg-brand px-3 py-2 text-sm font-semibold text-white disabled:opacity-40">Switch on emergency mode</button>
            </div>
          ) : (
            <div className="mt-3 grid gap-2">
              <Pill tone="bad">Emergency mode ON</Pill>
              <button type="button" onClick={() => { setEmergency(false); setConfirm(false); }} className="rounded border border-line px-3 py-2 text-sm font-semibold">Switch off</button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

export function DistributionPanel({ titles }: { titles: string[] }) {
  const [queue, setQueue] = useState(
    titles.slice(0, 4).map((t, i) => ({ id: i, channel: ["Facebook Page", "Telegram", "Facebook Page", "X (scheduler)"][i], text: t, status: "Awaiting approval" })),
  );
  const [push, setPush] = useState({ title: "", topic: "All Bangla readers", checked: false });
  const [sent, setSent] = useState<string[]>(["08:05 · ঘূর্ণিঝড় সতর্কসংকেত (All Bangla readers) · 12.4% click-through (sample)"]);
  const cap = 4;
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <Card title="Social queue" phase="P2" action={<span className="text-xs text-muted">L3: the social editor approves each post</span>}>
        <ul className="grid gap-2">
          {queue.map((q) => (
            <li key={q.id} className="rounded border border-line p-3 text-sm">
              <div className="flex items-center justify-between"><b>{q.channel}</b><Pill tone={toneFor(q.status)}>{q.status}</Pill></div>
              <p className="mt-1 font-bn">{q.text}</p>
              <p className="mt-1 font-mono text-xs text-muted">utm_source={q.channel.split(" ")[0].toLowerCase()}&utm_medium=social</p>
              {q.status === "Awaiting approval" && (
                <div className="mt-2 flex gap-2">
                  <button type="button" className="rounded bg-ink px-3 py-1 text-xs font-semibold text-white" onClick={() => setQueue((x) => x.map((y) => (y.id === q.id ? { ...y, status: "Published" } : y)))}>Approve & post</button>
                  <button type="button" className="rounded border border-line px-3 py-1 text-xs" onClick={() => setQueue((x) => x.map((y) => (y.id === q.id ? { ...y, status: "Rejected" } : y)))}>Reject</button>
                </div>
              )}
            </li>
          ))}
        </ul>
        <Table className="mt-4" head={["Channel", "Connection"]} rows={[
          ["Facebook Page", <Pill key="a" tone="good">API connected</Pill>],
          ["Telegram channel", <Pill key="b" tone="good">Bot API connected</Pill>],
          ["WhatsApp Channel", <Pill key="c" tone="warn">Manual posting</Pill>],
          ["X, LinkedIn, Threads", <Pill key="d" tone="info">Via scheduling tool</Pill>],
          ["Instagram, TikTok, YouTube", <Pill key="e" tone="neutral">Later (API approval)</Pill>],
        ]} />
      </Card>
      <div className="grid content-start gap-4">
        <Card title="Push alert" phase="P2" action={<span className="text-xs text-muted">Always triggered by a person</span>}>
          <label className="block text-sm">Alert text<input id="push-title" className="mt-1 w-full rounded border border-line px-3 py-2 font-bn" value={push.title} onChange={(e) => setPush({ ...push, title: e.target.value })} placeholder="ব্রেকিং: …" /></label>
          <label className="mt-2 block text-sm">Audience
            <select id="push-topic" className="mt-1 w-full rounded border border-line px-2 py-2" value={push.topic} onChange={(e) => setPush({ ...push, topic: e.target.value })}>
              {["All Bangla readers", "All English readers", "District: Patuakhali", "District: Bhola", "Topic: Fact Check"].map((x) => <option key={x}>{x}</option>)}
            </select>
          </label>
          <div className="mt-3 rounded-lg bg-ink p-3 text-white">
            <div className="text-xs text-white/60">Preview · True News</div>
            <div className="font-bn font-semibold">{push.title || "Alert text appears here"}</div>
          </div>
          <label className="mt-3 flex items-center gap-2 text-sm"><input id="push-check" type="checkbox" checked={push.checked} onChange={(e) => setPush({ ...push, checked: e.target.checked })} />I have checked the preview and the audience</label>
          <button type="button" disabled={!push.checked || !push.title || sent.length >= cap} onClick={() => { setSent((s) => [`now · ${push.title} (${push.topic})`, ...s]); setPush({ ...push, title: "", checked: false }); }} className="mt-2 rounded bg-brand px-3 py-2 text-sm font-semibold text-white disabled:opacity-40">
            Send push
          </button>
          <p className="mt-2 text-xs text-muted">{sent.length} of {cap} alerts used this hour · quiet hours 00:00–06:00 except emergencies</p>
          <ul className="mt-2 grid gap-1 text-xs text-muted">{sent.map((s) => <li key={s} className="font-bn">• {s}</li>)}</ul>
        </Card>
        <Card title="Morning newsletter draft" phase="P2">
          <p className="text-sm text-muted">Assembled automatically at 05:30 from the most-read and editor-picked stories; an editor approves before the 07:00 send.</p>
          <ol className="mt-2 list-decimal pl-5 font-bn text-sm">{titles.slice(0, 5).map((t) => <li key={t}>{t}</li>)}</ol>
        </Card>
      </div>
    </div>
  );
}

type Auto = { id: string; name: string; owner: string; level: string; trigger: string; status: string; success: string; lastRun: string; phase: string };

export function AutomationPanel({ items, runs }: { items: Auto[]; runs: { time: string; workflow: string; result: string; ms: number; cost: string }[] }) {
  const [list, setList] = useState(items);
  const [stopped, setStopped] = useState(false);
  const budgets = [
    { name: "AI providers (via gateway)", used: 4200, cap: 15000 },
    { name: "Speech-to-text & OCR", used: 1800, cap: 6000 },
    { name: "Email & push services", used: 2600, cap: 5000 },
  ];
  return (
    <div className="grid gap-4">
      <div className={cx("flex flex-wrap items-center justify-between gap-3 rounded-lg border-2 p-4", stopped ? "border-brand bg-brand-soft" : "border-line bg-white")}>
        <div>
          <h2 className="font-display text-lg font-semibold">Global emergency stop</h2>
          <p className="text-sm text-muted">Pauses every outbound automation: social posts, push, email and CRM sequences. Native publishing keeps working.</p>
        </div>
        <button type="button" onClick={() => setStopped((s) => !s)} className={cx("rounded px-4 py-2 font-semibold", stopped ? "bg-ink text-white" : "bg-brand text-white")} aria-pressed={stopped}>
          {stopped ? "Resume automations" : "Stop all outbound automations"}
        </button>
      </div>
      <Card title="Automation registry" action={<span className="text-xs text-muted">Owner, level and off switch for every automation (AUT-01)</span>}>
        <Table
          head={["ID", "Automation", "Phase", "Level", "Trigger", "Owner", "Success", "Last run", "Status", ""]}
          rows={list.map((a) => {
            const outbound = /distribution|crm|alert/i.test(a.name);
            const status = stopped && outbound ? "Paused (emergency stop)" : a.status;
            return [
              <span key="i" className="whitespace-nowrap font-mono text-xs">{a.id}</span>, a.name, <PhaseBadge key="p" phase={a.phase as "P1" | "P2"} short />,
              <span key="l" className="font-mono text-xs">{a.level}</span>, a.trigger, a.owner, a.success, a.lastRun,
              <Pill key="s" tone={toneFor(status)}>{status}</Pill>,
              a.level === "—" ? "" : (
                <button key="b" type="button" className="rounded border border-line px-2 py-0.5 text-xs hover:border-ink" onClick={() => setList((x) => x.map((y) => (y.id === a.id ? { ...y, status: y.status === "Paused" ? "Active" : "Paused" } : y)))}>
                  {a.status === "Paused" ? "Resume" : "Pause"}
                </button>
              ),
            ];
          })}
        />
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Monthly spending caps" phase="P2">
          <ul className="grid gap-3">
            {budgets.map((b) => (
              <li key={b.name} className="text-sm">
                <div className="flex justify-between"><span>{b.name}</span><span className="font-mono">৳{b.used.toLocaleString("en-US")} / ৳{b.cap.toLocaleString("en-US")}</span></div>
                <Bar value={b.used} max={b.cap} tone={b.used / b.cap > 0.8 ? "bg-brand" : b.used / b.cap > 0.5 ? "bg-amber-500" : "bg-emerald-600"} />
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted">Alerts at 50%, 80% and 100%. At 100% the workflow pauses until the owner raises the cap.</p>
        </Card>
        <Card title="Recent runs">
          <Table head={["Time", "Workflow", "Result", "ms", "Cost"]} rows={runs.map((r) => [r.time, r.workflow, <Pill key="r" tone={toneFor(r.result)}>{r.result}</Pill>, r.ms.toLocaleString("en-US"), r.cost])} />
        </Card>
      </div>
      <Card title="Maximum automation level by type of action">
        <Table head={["Type of action", "Max level"]} rows={[
          ["Mechanical processing (images, sitemaps, cache, backups)", "L4"],
          ["Structured data feeds with source, timestamp and fallback", "L4"],
          ["Distribution of approved content", "L3 → L4 on evidence"],
          ["Push notifications and breaking alerts", "L3 (always a person)"],
          ["AI-generated text, translation, captions", "L2 (suggestions)"],
          ["Publishing original journalism; corrections; retractions", "L3"],
          ["Money: invoices, refunds, payroll, ad spend", "L2 drafts, L3 approval"],
          ["People decisions", "L1"],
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
    <button type="button" onClick={() => setTab(k)} aria-pressed={tab === k} className={cx("rounded-full px-3 py-1.5 text-sm font-medium", tab === k ? "bg-ink text-white" : "border border-line bg-white")}>{label}</button>
  );
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {tabBtn("modules", `Feature modules (${data.modules.length})`)}
        {tabBtn("automation", `Automation areas (${data.automationAreas.length})`)}
        {tabBtn("backlog", `Backlog (${data.backlog.length})`)}
        {tab === "backlog" && (
          <select id="rm-phase" aria-label="Phase" className="rounded border border-line bg-white px-2 py-1.5 text-sm" value={phase} onChange={(e) => setPhase(e.target.value)}>
            <option value="all">All phases</option><option value="P1">Must-have</option><option value="P2">Should-have</option><option value="P3">Later</option>
          </select>
        )}
        <label htmlFor="rm-q" className="sr-only">Search</label>
        <input id="rm-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search, e.g. bKash, push, district" className="min-w-0 flex-1 rounded border border-line bg-white px-3 py-1.5 text-sm" />
      </div>
      {tab !== "backlog" ? (
        <div className="grid gap-3">
          {covRows.map((m) => (
            <article key={`${m.part}-${m.n}`} className="overflow-hidden rounded-lg border border-line bg-white">
              <div className="flex flex-wrap items-baseline gap-2 border-b border-line bg-wash px-3 py-2">
                <span className="font-mono text-sm font-semibold text-brand-ink">§{m.n}</span>
                <h3 className="font-semibold">{m.name}</h3>
                <span className="text-xs text-muted">{m.part}</span>
              </div>
              <div className="grid md:grid-cols-3">
                {([["P1", m.must], ["P2", m.should], ["P3", m.later]] as const).map(([p, txt]) => (
                  <div key={p} className="border-line p-3 text-sm md:border-l md:first:border-l-0">
                    <PhaseBadge phase={p} />
                    <p className={cx("mt-1", txt === "—" && "text-muted")}>{txt === "—" ? "Nothing in this phase" : txt}</p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Card>
          <p className="mb-2 font-mono text-xs text-muted">{blRows.length} items</p>
          <Table
            head={["ID", "Phase", "Feature", "Source", "Value", "Effort", "Depends on"]}
            rows={blRows.map((b) => [
              <span key="i" className="whitespace-nowrap font-mono text-xs font-semibold">{b.id}</span>,
              <PhaseBadge key="p" phase={b.phase as "P1"} short />,
              <span key="f">{b.feature}{b.trigger && <span className="mt-1 block text-xs text-muted">Starts when: {b.trigger}</span>}</span>,
              <span key="s" className="whitespace-nowrap font-mono text-xs">{b.source}</span>, b.value, b.effort,
              <span key="d" className="font-mono text-xs">{b.depends}</span>,
            ])}
          />
        </Card>
      )}
    </div>
  );
}
