"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { GROUP_ORDER, ROLES, can, resources } from "@/lib/store";
import { resetDemoData, useCollection } from "@/lib/store/client";
import { setSession, useSession } from "@/lib/store/session";
import { Icon } from "./icons";
import { Bar, Card, Pill, Stat, Table, btn, cx, input, toneFor } from "./ui";

// ---------------- Dashboard ----------------

const DESKS = [
  { name: "National desk", icon: "Newspaper", tone: "text-blue-600", target: 12, note: "12 stories daily" },
  { name: "Bangladesh desk", icon: "MapPin", tone: "text-emerald-600", target: 20, note: "20 district stories daily" },
  { name: "Fact Check", icon: "BadgeCheck", tone: "text-red-600", target: 2, note: "2 fact checks daily" },
  { name: "Studio (TV)", icon: "Film", tone: "text-amber-600", target: 3, note: "3 episodes daily" },
  { name: "English desk", icon: "Languages", tone: "text-violet-600", target: 8, note: "8 stories daily" },
  { name: "Economy desk", icon: "LineChart", tone: "text-cyan-600", target: 6, note: "6 stories daily" },
];

function seeded(a: number, b: number) {
  const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function Dashboard() {
  const session = useSession();
  const articles = useCollection("articles");
  const breaking = useCollection("breaking");
  const runs = useCollection("workflow-runs");
  const invoices = useCollection("invoices");
  const assignments = useCollection("assignments");
  const tasks = useCollection("tasks");
  const calendar = useCollection("calendar");
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);

  const hour = now ? Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", hour: "numeric", hour12: false }).format(now)) : 12;
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const days = useMemo(() => (now ? Array.from({ length: 7 }, (_, i) => new Date(now.getTime() - (6 - i) * 86400000)) : []), [now]);
  const a = articles.rows ?? [];
  const published = a.filter((x) => /Published|Updated|Corrected/.test(String(x.status)));
  const waiting = a.filter((x) => ["Submitted", "Under review", "Fact checking", "Legal review"].includes(String(x.status)));
  const live = (breaking.rows ?? []).filter((b) => b.state === "Live").length;
  const fails = (runs.rows ?? []).filter((r) => r.result === "Failed").length;
  const paid = (invoices.rows ?? []).filter((i) => i.status === "Paid").reduce((n, i) => n + Number(i.amount ?? 0), 0);

  return (
    <div>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[2.4rem] font-extrabold leading-tight tracking-tight text-slate-900">{greeting}, {session.name}!</h1>
          <p className="mt-1 text-lg text-slate-500">Here&apos;s your newsroom overview for today. Small steps, verified facts.</p>
        </div>
        <p className="text-lg font-semibold text-slate-700">{now ? now.toLocaleDateString("en-GB", { timeZone: "Asia/Dhaka", weekday: "short", day: "numeric", month: "short" }) : ""}</p>
      </div>

      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Stat label="Published (all time, demo)" value={String(published.length)} note={`${published.filter((x) => x.edition === "bn").length} বাংলা · ${published.filter((x) => x.edition === "en").length} English`} icon={<Icon name="Newspaper" size={16} className="text-slate-400" />} />
        <Stat label="Waiting for review" value={String(waiting.length)} note={`${waiting.filter((x) => x.status === "Legal review").length} in legal review`} tone={waiting.length ? "warn" : "good"} icon={<Icon name="Columns3" size={16} className="text-slate-400" />} />
        <Stat label="Breaking banners live" value={String(live)} note="expire automatically" tone={live ? "bad" : undefined} icon={<Icon name="Siren" size={16} className="text-slate-400" />} />
        <Stat label="Revenue collected (demo)" value={`৳${paid.toLocaleString("en-IN")}`} note="paid invoices" icon={<Icon name="Wallet" size={16} className="text-slate-400" />} />
        <Stat label="Automation failures" value={String(fails)} note="last 24 hours" tone={fails ? "warn" : "good"} icon={<Icon name="Zap" size={16} className="text-slate-400" />} />
      </div>

      <div className="grid gap-5 2xl:grid-cols-[1.6fr_1fr]">
        <Card title="Last 7 days · desk targets">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[44rem] border-collapse text-sm">
              <thead>
                <tr>
                  <th className="pb-3 text-left font-normal text-slate-500">Desk</th>
                  {days.map((d, i) => (
                    <th key={i} className={cx("pb-3 text-center font-normal", i === 6 ? "text-primary-ink" : "text-slate-500")}>
                      <span className="block font-semibold">{d.toLocaleDateString("en-GB", { timeZone: "Asia/Dhaka", weekday: "short" })}</span>
                      <span className="text-xs">{d.toLocaleDateString("en-GB", { timeZone: "Asia/Dhaka", day: "numeric" })}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {DESKS.map((desk, di) => {
                  const today = Math.min(desk.target, Math.round(desk.target * (0.35 + seeded(di, 99) * 0.6)));
                  return (
                    <tr key={desk.name} className="border-t border-slate-100">
                      <td className="py-3 pr-4">
                        <span className="flex items-center gap-2"><Icon name={desk.icon} size={17} className={desk.tone} /><b className="font-medium text-slate-900">{desk.name}</b><span className="text-slate-400">· {desk.note}</span></span>
                        <span className="mt-1 block text-xs font-medium text-slate-500">{today} of {desk.target} today</span>
                        <span className="mt-1 block w-48"><Bar value={today} max={desk.target} tone={today >= desk.target ? "bg-emerald-500" : "bg-primary"} /></span>
                      </td>
                      {days.map((d, i) => {
                        const met = i === 6 ? today >= desk.target : seeded(di, i) > 0.35;
                        return (
                          <td key={i} className="py-3 text-center">
                            <span title={met ? "Target met" : "Target missed"} className={cx("mx-auto grid h-10 w-10 place-items-center rounded-xl border-2", met ? "border-emerald-500 bg-emerald-500 text-white" : i === 6 ? "border-emerald-200 bg-emerald-50/50" : "border-slate-200 bg-white")}>
                              {met && <Icon name="Check" size={18} strokeWidth={3} />}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="grid content-start gap-5">
          <Card title="Quick actions">
            <div className="grid grid-cols-2 gap-2">
              {[["/admin/articles/new", "PenLine", "Write a story"], ["/admin/breaking?new=1", "Siren", "Breaking alert"], ["/admin/fact-checks?new=1", "BadgeCheck", "New fact check"], ["/admin/assignments?new=1", "ListChecks", "Assign a story"], ["/admin/distribution", "Send", "Send push alert"], ["/admin/live-updates?new=1", "Radio", "Live update"]].map(([h, i, l]) => (
                <Link key={h} href={h} className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-700 hover:border-primary hover:bg-primary-soft/40 hover:text-primary-ink"><Icon name={i} size={17} />{l}</Link>
              ))}
            </div>
          </Card>
          <Card title="Coming up" action={<Link href="/admin/calendar" className="text-sm text-primary-ink hover:underline">Calendar</Link>}>
            <ul className="grid gap-2.5 text-sm">
              {(calendar.rows ?? []).slice(0, 4).map((c) => (
                <li key={c.id} className="flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-center text-[0.65rem] font-semibold leading-tight text-slate-600">{new Date(String(c.date)).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span><span>{String(c.title)}<span className="block text-xs text-slate-500">{String(c.kind)}</span></span></li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Card title="Waiting for review" action={<Link href="/admin/workflow" className="text-sm text-primary-ink hover:underline">Approval board</Link>}>
          <Table head={["Story", "Status", "Flags"]} rows={waiting.slice(0, 6).map((s) => [
            <Link key="t" href={`/admin/articles/${s.id}`} className="font-medium hover:text-primary-ink" lang={String(s.edition)}>{String(s.title)}</Link>,
            <Pill key="s" tone={toneFor(String(s.status))}>{String(s.status)}</Pill>, Array.isArray(s.flags) && s.flags.length ? (s.flags as string[]).join(", ") : "—",
          ])} />
        </Card>
        <Card title="Assignments & tasks" action={<Link href="/admin/tasks" className="text-sm text-primary-ink hover:underline">All tasks</Link>}>
          <ul className="grid gap-2 text-sm">
            {[...(assignments.rows ?? []).filter((x) => x.status !== "Done").slice(0, 3).map((x) => ({ t: String(x.story), s: String(x.status), h: `/admin/assignments/${x.id}` })), ...(tasks.rows ?? []).filter((x) => x.status !== "Done").slice(0, 3).map((x) => ({ t: String(x.title), s: String(x.status), h: `/admin/tasks/${x.id}` }))].map((x) => (
              <li key={x.h}><Link href={x.h} className="flex items-center justify-between gap-3 rounded-xl px-2 py-1.5 hover:bg-slate-50"><span className="min-w-0 truncate">{x.t}</span><Pill tone={toneFor(x.s)}>{x.s}</Pill></Link></li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

// ---------------- Roles ----------------

export function RolesMatrix() {
  const groups = GROUP_ORDER.map((g) => ({ g, r: resources.find((x) => x.group === g && !x.readonly)! })).filter((x) => x.r);
  const session = useSession();
  return (
    <Card>
      <Table head={["Role", "Publish", ...groups.map((x) => x.g)]} rows={ROLES.map((role) => [
        <button key="r" type="button" onClick={() => setSession({ ...session, role })} className={cx("text-left font-medium hover:text-primary-ink", session.role === role && "text-primary-ink")}>{role}{session.role === role ? " (you)" : ""}</button>,
        can(role, "publish", groups[0].r) ? <Pill key="p" tone="good">Yes</Pill> : <span key="p" className="text-slate-300">—</span>,
        ...groups.map(({ g, r }) => {
          const del = can(role, "delete", r);
          const ed = can(role, "update", r);
          return <span key={g} className={cx("text-xs font-medium", del ? "text-emerald-700" : ed ? "text-primary-ink" : "text-slate-400")}>{del ? "Full" : ed ? "Edit" : "View"}</span>;
        }),
      ])} />
      <p className="mt-3 text-xs text-slate-500">Full = create, edit and delete. Edit = create and edit. View = read only. The Auditor role is read-only everywhere. Click a role to act as it.</p>
    </Card>
  );
}

// ---------------- Developer ----------------

type Meta = { key: string; label: string; group: string; fields: number; records: number; readonly: boolean };

export function DeveloperPanel({ sql, resources: meta }: { sql: string; resources: Meta[] }) {
  const [tab, setTab] = useState<"connect" | "sql" | "api" | "resources">("connect");
  const [copied, setCopied] = useState(false);
  const [res, setRes] = useState("articles");
  const [out, setOut] = useState("");
  const tryApi = async () => {
    setOut("Loading…");
    try {
      const r = await fetch(`/api/v1/${res}?limit=2`);
      setOut(JSON.stringify(await r.json(), null, 2));
    } catch (e) {
      setOut(String(e));
    }
  };
  const tabs = [["connect", "Connect a database"], ["sql", "SQL schema"], ["api", "REST API"], ["resources", `Resources (${meta.length})`]] as const;
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2">{tabs.map(([k, l]) => <button key={k} type="button" onClick={() => setTab(k)} className={cx("rounded-full px-3.5 py-1.5 text-sm font-medium", tab === k ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-600")}>{l}</button>)}</div>
      {tab === "connect" && (
        <Card title="Three steps to a real database">
          <ol className="grid gap-4 text-sm">
            <li><b>1. Create the tables.</b> Run the SQL schema on PostgreSQL (Supabase, Neon or your own server). It has one table per resource, {meta.length} in all, with constraints for every status list.</li>
            <li><b>2. Point the API at the database.</b> Replace the five functions in <code className="rounded bg-slate-100 px-1">lib/store/server.ts</code> (list, get, create, update, remove) with queries. The route handlers in <code className="rounded bg-slate-100 px-1">app/api/v1</code> stay as they are; add authentication there.</li>
            <li><b>3. Switch the screens to the API.</b> Set <code className="rounded bg-slate-100 px-1">NEXT_PUBLIC_DATA_SOURCE=api</code>. Every admin screen then reads and writes through <code className="rounded bg-slate-100 px-1">/api/v1</code> instead of the browser&apos;s demo storage.</li>
          </ol>
          <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Right now everything you change is saved only in this browser, so you can try every feature safely. Use <b>Reset demo data</b> in the profile menu to start again.</p>
        </Card>
      )}
      {tab === "sql" && (
        <Card title="PostgreSQL schema" action={<button type="button" className={btn.secondary} onClick={() => navigator.clipboard?.writeText(sql).then(() => setCopied(true), () => setCopied(false))}><Icon name="Copy" size={15} />{copied ? "Copied" : "Copy SQL"}</button>}>
          <p className="mb-3 text-sm text-slate-500">Also available at <a className="text-primary-ink hover:underline" href="/api/v1/_schema">/api/v1/_schema</a>.</p>
          <pre className="max-h-[60vh] overflow-auto rounded-xl bg-slate-900 p-4 text-xs leading-relaxed text-slate-100">{sql}</pre>
        </Card>
      )}
      {tab === "api" && (
        <Card title="REST API (/api/v1)">
          <Table head={["Method", "Path", "Does"]} rows={[
            ["GET", "/api/v1/{resource}?q=&status=&limit=&offset=", "List records with search and filters"], ["POST", "/api/v1/{resource}", "Create (validates required fields)"],
            ["GET", "/api/v1/{resource}/{id}", "Read one record"], ["PATCH", "/api/v1/{resource}/{id}", "Update fields"], ["DELETE", "/api/v1/{resource}/{id}", "Delete"],
            ["GET", "/api/v1/_schema", "PostgreSQL DDL (?format=json for the registry)"],
          ].map(([m, p, d]) => [<span key="m" className="font-mono text-xs font-semibold">{m}</span>, <span key="p" className="font-mono text-xs">{p}</span>, d])} />
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <label htmlFor="api-res" className="text-sm font-medium">Try it:</label>
            <select id="api-res" className={cx(input, "w-60")} value={res} onChange={(e) => setRes(e.target.value)}>{meta.map((m) => <option key={m.key} value={m.key}>{m.key}</option>)}</select>
            <button type="button" className={btn.primary} onClick={tryApi}>GET /api/v1/{res}</button>
          </div>
          {out && <pre className="mt-3 max-h-80 overflow-auto rounded-xl bg-slate-900 p-4 text-xs text-slate-100">{out}</pre>}
        </Card>
      )}
      {tab === "resources" && (
        <Card>
          <Table head={["Resource", "Area", "Fields", "Demo records", "Writable"]} rows={meta.map((m) => [
            <Link key="k" href={`/admin/${m.key}`} className="font-medium hover:text-primary-ink">{m.label} <span className="font-mono text-xs text-slate-400">{m.key}</span></Link>, m.group, String(m.fields), String(m.records), m.readonly ? "System only" : "Yes",
          ])} />
        </Card>
      )}
    </div>
  );
}

// ---------------- Settings ----------------

const SETTINGS_KEY = "tn:settings";
export const DEFAULT_SETTINGS = {
  siteNameBn: "ট্রু নিউজ", siteNameEn: "True News", tagline: "Verified news, every day.", timezone: "Asia/Dhaka", editor: "[Editor name]", publisher: "[Publisher name]",
  registration: "Application in progress", ga4: "G-XXXXXXX (sample)", gam: "Network 123456 (sample)", maintenance: false,
  features: { liveBlog: true, webPush: true, aiAssist: true, comments: true, memberships: true, paywall: true, jobs: true, classifieds: true, epaper: true, cookieBanner: true },
};

export function SettingsPanel() {
  const session = useSession();
  const [name, setName] = useState(session.name);
  const [s, setS] = useState(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState(false);
  useEffect(() => setName(session.name), [session.name]);
  useEffect(() => {
    try {
      const v = JSON.parse(window.localStorage.getItem(SETTINGS_KEY) ?? "null");
      if (v) setS({ ...DEFAULT_SETTINGS, ...v, features: { ...DEFAULT_SETTINGS.features, ...v.features } });
    } catch {
      /* ignore */
    }
  }, []);
  const save = () => {
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
    } catch {
      /* ignore */
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };
  const text = (k: keyof typeof DEFAULT_SETTINGS, label: string) => (
    <label className="text-sm font-medium text-slate-700">{label}<input id={`set-${k}`} className={cx(input, "mt-1.5")} value={String(s[k])} onChange={(e) => setS({ ...s, [k]: e.target.value })} /></label>
  );
  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_22rem]">
      <div className="grid content-start gap-5">
        <Card title="Site">
          <div className="grid gap-4 sm:grid-cols-2">
            {text("siteNameBn", "Site name (Bangla)")}{text("siteNameEn", "Site name (English)")}{text("tagline", "Tagline")}{text("timezone", "Timezone")}
            {text("editor", "Editor (shown in footer)")}{text("publisher", "Publisher (shown in footer)")}{text("registration", "Online portal registration")}{text("ga4", "Google Analytics ID")}{text("gam", "Google Ad Manager network")}
          </div>
          <label className="mt-4 flex items-center gap-2 text-sm"><input id="set-maint" type="checkbox" checked={s.maintenance} onChange={(e) => setS({ ...s, maintenance: e.target.checked })} />Maintenance mode</label>
        </Card>
        <Card title="Features on the website">
          <div className="grid gap-2 sm:grid-cols-2">
            {Object.entries(s.features).map(([k, v]) => (
              <label key={k} className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-sm">
                {k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase())}
                <input id={`feat-${k}`} type="checkbox" checked={v} onChange={(e) => setS({ ...s, features: { ...s.features, [k]: e.target.checked } })} />
              </label>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-500">These switch features on the public site in this browser (for example comments, the paywall and the cookie banner). Custom code injection is not offered, for security.</p>
        </Card>
        <div className="flex gap-2"><button type="button" className={btn.primary} onClick={save}>{saved ? "Saved" : "Save settings"}</button></div>
      </div>
      <div className="grid content-start gap-5">
        <Card title="Your profile">
          <label className="text-sm font-medium text-slate-700">Display name<input id="profile-name" className={cx(input, "mt-1.5")} value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label className="mt-3 block text-sm font-medium text-slate-700">Role<select id="profile-role" className={cx(input, "mt-1.5")} value={session.role} onChange={(e) => setSession({ name, role: e.target.value })}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select></label>
          <button type="button" className={cx(btn.primary, "mt-3")} onClick={() => setSession({ ...session, name: name || "Md." })}>Update profile</button>
        </Card>
        <Card title="Demo data">
          <p className="text-sm text-slate-500">All records live in this browser. Resetting restores the original demo data in every module.</p>
          <button type="button" className={cx(btn.danger, "mt-3")} onClick={() => resetDemoData()}>Reset demo data</button>
        </Card>
      </div>
    </div>
  );
}
