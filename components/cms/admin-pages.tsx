"use client";

import { useEffect, useState } from "react";
import { GROUP_ORDER, ROLES, can, resources, type Resource } from "@/lib/store";
import { data, resetDemoData } from "@/lib/store/client";
import { setSession, useSession } from "@/lib/store/session";
import { Icon } from "./icons";
import { useAiStatus } from "./shell";
import { Button, Card, Field, Notice, PageHeader, Pill, cx, inputCls, toast } from "./ui";

export function RolesMatrix() {
  const groups = GROUP_ORDER.map((g) => resources.find((r) => r.group === g)).filter(Boolean) as Resource[];
  const articles = resources.find((r) => r.key === "articles")!;
  return (
    <div>
      <PageHeader title="Roles & permissions" icon="ShieldCheck" sub="What each role can change. Everyone can read; the Auditor role is read-only; only senior editors can publish. Switch roles from the account menu to try it." />
      <Card pad={false}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[60rem] text-sm">
            <thead><tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-500"><th className="sticky left-0 bg-white px-4 py-3">Role</th>{GROUP_ORDER.map((g) => <th key={g} className="px-2 py-3 text-center">{g}</th>)}<th className="px-2 py-3 text-center">Publish</th></tr></thead>
            <tbody>
              {ROLES.map((role) => (
                <tr key={role} className="border-b border-slate-50">
                  <td className="sticky left-0 bg-white px-4 py-2 font-medium">{role}</td>
                  {groups.map((r) => {
                    const w = can(role, "update", { ...r, readonly: false });
                    const d = can(role, "delete", { ...r, readonly: false });
                    return <td key={r.group} className="px-2 py-2 text-center">{d ? <Pill tone="good">Full</Pill> : w ? <Pill tone="info">Edit</Pill> : <span className="text-slate-300">View</span>}</td>;
                  })}
                  <td className="px-2 py-2 text-center">{can(role, "publish", articles) ? <Icon name="CircleCheck" size={17} className="mx-auto text-mint" /> : <span className="text-slate-300">—</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

const FEATURES: [string, string][] = [
  ["aiAssist", "AI news assistant on the website"], ["comments", "Reader comments"], ["memberships", "Membership and checkout"], ["paywall", "Metered paywall"], ["liveBlog", "Live blogs"],
  ["webPush", "Browser push alerts"], ["jobs", "Jobs portal"], ["classifieds", "Classifieds"], ["epaper", "E-paper"], ["cookieBanner", "Cookie consent banner"],
];
const DEFAULT = { siteNameBn: "ট্রু নিউজ", siteNameEn: "True News", tagline: "সত্য খবর, যাচাই করা খবর", email: "newsroom@truenews.press", phone: "", address: "", editor: "", publisher: "", facebook: "", youtube: "", features: Object.fromEntries(FEATURES.map(([k]) => [k, true])) as Record<string, boolean> };

export function SiteSettings() {
  const session = useSession();
  const [s, setS] = useState(DEFAULT);
  const [name, setName] = useState(session.name);
  useEffect(() => {
    try {
      const raw = localStorage.getItem("tn:settings");
      if (raw) setS({ ...DEFAULT, ...JSON.parse(raw), features: { ...DEFAULT.features, ...(JSON.parse(raw).features ?? {}) } });
    } catch {
      /* ignore */
    }
  }, []);
  const save = (n: typeof s) => {
    setS(n);
    try {
      localStorage.setItem("tn:settings", JSON.stringify(n));
    } catch {
      /* ignore */
    }
  };
  const field = (k: keyof typeof DEFAULT, label: string) => <Field label={label}><input className={inputCls} value={String(s[k] ?? "")} onChange={(e) => save({ ...s, [k]: e.target.value })} /></Field>;
  return (
    <div>
      <PageHeader title="Site settings" icon="Settings2" sub="Identity, contact details and website features. Feature switches take effect on the public site immediately (in this browser for the demo)." />
      <div className="grid gap-5 xl:grid-cols-2">
        <Card title="Identity and contact">
          <div className="grid gap-3 sm:grid-cols-2">
            {field("siteNameBn", "Name (Bangla)")}{field("siteNameEn", "Name (English)")}{field("tagline", "Tagline")}{field("email", "Newsroom email")}{field("phone", "Phone")}{field("address", "Address")}{field("editor", "Editor")}{field("publisher", "Publisher")}{field("facebook", "Facebook page")}{field("youtube", "YouTube channel")}
          </div>
        </Card>
        <div className="grid content-start gap-5">
          <Card title="Website features">
            <ul className="grid gap-2">{FEATURES.map(([k, label]) => <li key={k} className="flex items-center justify-between gap-3 text-sm"><span>{label}</span><button type="button" role="switch" aria-checked={s.features[k] !== false} onClick={() => save({ ...s, features: { ...s.features, [k]: !(s.features[k] !== false) } })} className={cx("relative h-6 w-11 rounded-full transition", s.features[k] !== false ? "bg-mint" : "bg-slate-300")}><span className={cx("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition", s.features[k] !== false ? "left-[1.4rem]" : "left-0.5")} /></button></li>)}</ul>
          </Card>
          <Card title="Your profile">
            <div className="grid gap-3">
              <Field label="Display name"><input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} /></Field>
              <Field label="Role (demo)"><select className={inputCls} value={session.role} onChange={(e) => setSession({ ...session, role: e.target.value })}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select></Field>
              <div className="flex gap-2"><Button tone="primary" onClick={() => { setSession({ ...session, name: name || "Demo Editor" }); toast("Profile saved"); }}>Save profile</Button><Button tone="danger" icon="RefreshCw" onClick={() => { if (confirm("Reset all demo data in this browser?")) { resetDemoData(); toast("Demo data reset"); } }}>Reset demo data</Button></div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export function SystemHealth() {
  const status = useAiStatus();
  const [storage, setStorage] = useState<{ used: number; quota: number } | null>(null);
  const [counts, setCounts] = useState<[string, number][]>([]);
  useEffect(() => {
    navigator.storage?.estimate?.().then((e) => setStorage({ used: e.usage ?? 0, quota: e.quota ?? 0 }));
    Promise.all(resources.map(async (r) => [r.label, (await data.list(r.key)).length] as [string, number])).then((x) => setCounts(x.sort((a, b) => b[1] - a[1])));
  }, []);
  const checks: [string, boolean | undefined, string][] = [
    ["Admin password set", status?.authEnabled, "Set ADMIN_PASSWORD so /admin and live AI need sign-in."],
    ["Claude connected", status?.providers.anthropic, "ANTHROPIC_API_KEY on the server."],
    ["OpenAI connected", status?.providers.openai, "OPENAI_API_KEY for images, voice, video and ChatGPT."],
    ["HTTPS", typeof window !== "undefined" ? location.protocol === "https:" || location.hostname === "localhost" : undefined, "Serve the site over HTTPS (automatic on Vercel)."],
    ["Database connected", process.env.NEXT_PUBLIC_DATA_SOURCE === "api", "Set NEXT_PUBLIC_DATA_SOURCE=api after connecting PostgreSQL (see Developer & API)."],
  ];
  return (
    <div>
      <PageHeader title="System health" icon="Server" sub="Launch readiness, connections and storage." />
      <div className="grid gap-5 xl:grid-cols-2">
        <Card title="Readiness checks">
          <ul className="grid gap-2 text-sm">{checks.map(([l, ok, hint]) => <li key={l} className="flex items-start gap-2.5 rounded-xl bg-slate-50 px-3 py-2"><Icon name={ok ? "CircleCheck" : "TriangleAlert"} size={17} className={ok ? "mt-0.5 text-mint" : "mt-0.5 text-amber-500"} /><span><b>{l}</b><span className="block text-xs text-slate-500">{hint}</span></span></li>)}</ul>
          {status && !status.live && <div className="mt-3"><Notice tone="warn">{status.reason}</Notice></div>}
        </Card>
        <Card title="Data and storage">
          {storage && <p className="mb-3 text-sm">Browser storage used: <b>{(storage.used / 1024 / 1024).toFixed(1)} MB</b> of {(storage.quota / 1024 / 1024 / 1024).toFixed(1)} GB (demo data, AI images, audio and video).</p>}
          <ul className="grid max-h-80 grid-cols-2 gap-x-4 gap-y-1 overflow-y-auto text-sm">{counts.map(([l, n]) => <li key={l} className="flex justify-between gap-2"><span className="truncate text-slate-600">{l}</span><span className="tabular-nums">{n}</span></li>)}</ul>
        </Card>
      </div>
    </div>
  );
}

export function DeveloperPage({ sql, keys }: { sql: string; keys: { key: string; label: string; group: string; fields: number; readonly: boolean }[] }) {
  const [res, setRes] = useState("articles");
  const [out, setOut] = useState("");
  return (
    <div>
      <PageHeader title="Developer & API" icon="Code2" sub="Connect your database and integrate other systems. Every module has a REST endpoint and a PostgreSQL table." />
      <div className="grid gap-5 xl:grid-cols-2">
        <Card title="Connect a database (PostgreSQL)">
          <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700">
            <li>Create the tables: run the SQL below (or fetch it from <code>/api/v1/_schema</code>) on PostgreSQL, Supabase or Neon.</li>
            <li>Implement the five functions in <code>lib/store/server.ts</code> (list, get, create, update, remove) with your database client.</li>
            <li>Set <code>NEXT_PUBLIC_DATA_SOURCE=api</code> so the admin and website use the API instead of browser storage.</li>
            <li>Set <code>ADMIN_PASSWORD</code> (or plug in SSO). Writes to <code>/api/v1</code> then need a signed-in admin, except reader actions such as comments and sign-ups.</li>
            <li>Move AI media from browser storage to object storage (S3, R2 or Vercel Blob) in <code>lib/blobstore.ts</code>.</li>
          </ol>
          <div className="mt-3 flex gap-2"><Button icon="Copy" onClick={() => { navigator.clipboard?.writeText(sql); toast("SQL copied"); }}>Copy SQL ({keys.length} tables)</Button><a href="/api/v1/_schema" target="_blank" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"><Icon name="ExternalLink" size={15} />Open schema</a></div>
        </Card>
        <Card title="REST API">
          <pre className="overflow-x-auto rounded-xl bg-slate-900 p-3 text-xs text-slate-100">{`GET    /api/v1/{module}?q=&status=&limit=&offset=
POST   /api/v1/{module}
GET    /api/v1/{module}/{id}
PATCH  /api/v1/{module}/{id}
DELETE /api/v1/{module}/{id}

POST   /api/ai/text    { task, input, provider, model }
POST   /api/ai/image   { prompt, size }
POST   /api/ai/voice   { text, lang, provider, voice }  → audio/mpeg
POST   /api/ai/video   { prompt, seconds, size }        → job id
GET    /api/ai/video/{id}          (status)
GET    /api/ai/video/{id}/content  (mp4)
GET    /api/ai/status`}</pre>
          <div className="mt-3 flex gap-2"><select aria-label="Module" className={cx(inputCls, "w-56")} value={res} onChange={(e) => setRes(e.target.value)}>{keys.map((k) => <option key={k.key} value={k.key}>{k.key}</option>)}</select><Button onClick={async () => { const r = await fetch(`/api/v1/${res}?limit=2`); setOut(JSON.stringify(await r.json(), null, 2)); }}>Try GET</Button></div>
          {out && <pre className="mt-3 max-h-72 overflow-auto rounded-xl bg-slate-50 p-3 text-xs">{out}</pre>}
        </Card>
      </div>
      <Card title={`Modules (${keys.length})`} className="mt-5">
        <div className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2 xl:grid-cols-4">{keys.map((k) => <div key={k.key} className="flex justify-between gap-2 border-b border-slate-50 py-1"><span className="truncate"><code className="text-xs">{k.key}</code> <span className="text-slate-500">{k.group}</span></span><span className="text-xs text-slate-400">{k.fields} fields{k.readonly ? " · read-only" : ""}</span></div>)}</div>
      </Card>
    </div>
  );
}
