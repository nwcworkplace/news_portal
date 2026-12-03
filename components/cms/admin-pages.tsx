"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { GROUP_ORDER, ROLES, can, resources, type Resource } from "@/lib/store";
import { data, resetDemoData, useCollection } from "@/lib/store/client";
import { putFile } from "@/lib/blobstore";
import { DEFAULT_SITE, FEATURES, readSite, saveSite, type SiteSettings as SiteSettingsT } from "@/lib/site-settings";
import { StoredImage } from "./ai-kit";
import { RichText } from "./rich-text";
import { contextLines, GenerateWithAi, LabelWithAi, type GenSpec } from "./ai-field";
import { paragraphsToHtml } from "@/lib/sanitize";
import { setSession, useSession } from "@/lib/store/session";
import { Icon } from "./icons";
import { useAiStatus } from "./shell";
import { Button, Card, confirmBox, cx, Field, inputCls, Notice, PageHeader, Pill, Tabs, toast } from "./ui";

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

type TabId = "general" | "meta" | "social" | "features";
const TABS: { id: TabId; label: string }[] = [{ id: "general", label: "General" }, { id: "meta", label: "Meta & SEO" }, { id: "social", label: "Social links" }, { id: "features", label: "Features & data" }];

function ImageSetting({ label, hint, value, onChange }: { label: string; hint: string; value: string; onChange: (v: string) => void }) {
  return (
    <Field label={label} hint={hint}>
      <span className="flex flex-wrap items-center gap-2">
        {value ? <StoredImage refId={value} alt="" className="h-12 w-auto max-w-[10rem] !rounded-md border border-slate-200 bg-white object-contain p-1" /> : <span className="grid h-12 w-12 place-items-center rounded-md border border-dashed border-slate-300 text-xs text-slate-400">none</span>}
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"><Icon name="Upload" size={13} />Change<input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) onChange(await putFile(f)); }} /></label>
        {value && <Button size="sm" tone="ghost" icon="X" onClick={() => onChange("")}>Remove</Button>}
      </span>
    </Field>
  );
}

export function SiteSettings() {
  const sp = useSearchParams();
  const tab = (sp.get("tab") as TabId) || "general";
  const router = useRouter();
  const [s, setS] = useState<SiteSettingsT>(DEFAULT_SITE);
  const [dirty, setDirty] = useState(false);
  useEffect(() => setS(readSite()), []);
  const set = (p: Partial<SiteSettingsT>) => { setS({ ...s, ...p }); setDirty(true); };
  const save = () => { saveSite(s); setDirty(false); toast("Settings saved"); };
  /** What the AI knows about the site when it writes settings text. */
  const siteCtx = (k: keyof SiteSettingsT, label: string) => () => contextLines([["Site name (Bangla)", s.siteNameBn], ["Site name (English)", s.siteNameEn], ["Tagline", s.tagline], ["Domain", s.domain], ["Editor", s.editor], ["Publisher", s.publisher], ["Address", s.address], ["Phone", s.phone], ["Email", s.email], ["What the site covers", s.metaDescription], [`${label} (current text)`, s[k]]]);
  const ai = (k: keyof SiteSettingsT, label: string, spec?: Omit<GenSpec, "label">, html = false) => spec && (
    spec.list
      ? <GenerateWithAi spec={{ ...spec, label }} context={siteCtx(k, label)} value={String(s[k] ?? "").split(",").map((x) => x.trim()).filter(Boolean)} onResult={(v) => set({ [k]: v.join(", ") } as Partial<SiteSettingsT>)} />
      : <GenerateWithAi spec={{ ...spec, label }} context={siteCtx(k, label)} value={String(s[k] ?? "")} onResult={(v) => set({ [k]: html && v && !/<[a-z]/i.test(v) ? paragraphsToHtml(v.split(/\n{2,}/).map((x) => x.trim()).filter(Boolean)) : v } as Partial<SiteSettingsT>)} />
  );
  const text = (k: keyof SiteSettingsT, label: string, hint?: string, spec?: Omit<GenSpec, "label">) => <Field label={label} hint={hint} action={ai(k, label, spec)}><input className={inputCls} value={String(s[k] ?? "")} onChange={(e) => set({ [k]: e.target.value } as Partial<SiteSettingsT>)} /></Field>;
  const area = (k: keyof SiteSettingsT, label: string, hint?: string, mono = false, spec?: Omit<GenSpec, "label">) => <Field label={label} hint={hint} action={ai(k, label, spec)}><textarea rows={4} className={cx(inputCls, mono && "font-mono text-xs")} value={String(s[k] ?? "")} onChange={(e) => set({ [k]: e.target.value } as Partial<SiteSettingsT>)} /></Field>;
  const PAGE = " Short paragraphs separated by blank lines. Put any detail the newsroom must add (names, numbers, prices, dates) in [brackets].";
  const rich = (k: keyof SiteSettingsT, label: string, guide: string) => <div><LabelWithAi label={label}>{ai(k, label, { guide: guide + PAGE }, true)}</LabelWithAi><RichText value={String(s[k] ?? "")} onChange={(h) => set({ [k]: h } as Partial<SiteSettingsT>)} minHeight={160} /></div>;
  return (
    <div>
      <PageHeader title="Settings" icon="Settings2" sub="Identity, pages, search and social settings, and website features." actions={<Button tone="primary" icon="Save" disabled={!dirty} onClick={save}>Save settings</Button>} />
      <div className="mb-4"><Tabs tabs={TABS} value={tab} onChange={(id) => router.replace(`/admin/settings${id === "general" ? "" : `?tab=${id}`}`)} /></div>
      {dirty && <div className="mb-4"><Notice tone="warn">Unsaved changes.</Notice></div>}
      {tab === "general" && (
        <div className="grid gap-5 xl:grid-cols-2">
          <Card title="Identity and contact">
            <div className="grid gap-3 sm:grid-cols-2">
              {text("siteNameBn", "Name (Bangla)")}{text("siteNameEn", "Name (English)")}{text("tagline", "Tagline", undefined, { guide: "a short tagline for the news site, under 40 characters." })}{text("email", "Newsroom email")}{text("phone", "Mobile / phone")}{text("address", "Address")}{text("editor", "Editor")}{text("publisher", "Publisher")}
              <Field label="Brand colour"><span className="flex gap-2"><input type="color" aria-label="Brand colour" className="h-9 w-10 rounded border border-slate-200" value={s.brandColor} onChange={(e) => set({ brandColor: e.target.value })} /><input className={cx(inputCls, "font-mono text-xs")} value={s.brandColor} onChange={(e) => set({ brandColor: e.target.value })} /></span></Field>
              <Field label="Hover colour"><span className="flex gap-2"><input type="color" aria-label="Hover colour" className="h-9 w-10 rounded border border-slate-200" value={s.hoverColor} onChange={(e) => set({ hoverColor: e.target.value })} /><input className={cx(inputCls, "font-mono text-xs")} value={s.hoverColor} onChange={(e) => set({ hoverColor: e.target.value })} /></span></Field>
            </div>
          </Card>
          <Card title="Logos and images">
            <div className="grid gap-4">
              <ImageSetting label="Logo" hint="Header logo, SVG or PNG on a transparent background." value={s.logo} onChange={(v) => set({ logo: v })} />
              <ImageSetting label="Logo 2 (white, for dark backgrounds)" hint="Used in the footer and dark mode." value={s.logo2} onChange={(v) => set({ logo2: v })} />
              <ImageSetting label="Icon (512×512)" hint="Favicon and app icon." value={s.favicon} onChange={(v) => set({ favicon: v })} />
              <ImageSetting label="Default share image (1200×630)" hint="Used when a page has no image of its own." value={s.defaultImage} onChange={(v) => set({ defaultImage: v })} />
            </div>
          </Card>
          <Card title="Pages" className="xl:col-span-2">
            <div className="grid gap-4">{rich("aboutUs", "About us", "an About us page: who we are, what we cover and our editorial standards.")}{rich("contactUs", "Contact us", "a Contact us page saying how to reach the newsroom, using only the contact details given.")}{rich("terms", "Terms & conditions", "terms and conditions for using a news website, as short numbered points, to be checked by a lawyer.")}{rich("privacy", "Privacy policy", "a privacy policy for a news website (cookies, accounts, newsletters, analytics, readers' rights), to be checked by a lawyer.")}{rich("adTariff", "Advertisement price (tariff)", "an advertisement price page listing the ad positions, with every price left in [brackets]; never invent prices.")}{rich("commentPolicy", "Comment policy", "a comment policy: what is welcome, what is removed (abuse, hate, threats, spam, personal data) and how moderation works.")}{rich("footerInfo", "Footer information", "one or two footer lines with the editor, publisher and address, using only the details given.")}</div>
          </Card>
        </div>
      )}
      {tab === "meta" && (
        <div className="grid gap-5 xl:grid-cols-2">
          <Card title="Search engines">
            <div className="grid gap-3">
              {text("metaTitle", "Meta title", `${s.metaTitle.length}/60`, { guide: "the homepage SEO title under 60 characters: the site name and what it offers." })}{text("domain", "Domain")}{area("metaDescription", "Meta description", `${s.metaDescription.length}/160`, false, { guide: "the homepage meta description, under 160 characters." })}{area("metaKeywords", "Keywords", "Separate with commas.", false, { guide: "8–12 search keywords for the news site, in Bangla and English.", list: true })}
              {text("googleVerification", "Google Search Console verification")}{text("bingVerification", "Bing verification")}{text("ga4Id", "Google Analytics 4 measurement ID", "e.g. G-XXXXXXX")}
            </div>
          </Card>
          <Card title="Social and code">
            <div className="grid gap-3">
              <div className="grid gap-3 sm:grid-cols-3">{text("facebookPageId", "Facebook Page ID")}{text("facebookAppId", "Facebook App ID")}{text("xUsername", "X username")}</div>
              <Field label="Auto refresh (seconds, 0 = off)" hint="Reloads the homepage for readers who leave it open."><input type="number" min={0} className={inputCls} value={s.autoRefresh} onChange={(e) => set({ autoRefresh: Number(e.target.value) })} /></Field>
              {area("headerCode", "Header code", "Added inside <head> on every page, e.g. Google Tag Manager.", true)}{area("bodyCode", "Body code", "Added right after <body>, e.g. the Tag Manager noscript.", true)}{area("searchPlugin", "Search plugin", "Custom search engine code, if you use one.", true)}
              <Notice>Header and body code run on every page: only paste code from services you trust.</Notice>
            </div>
          </Card>
        </div>
      )}
      {tab === "social" && (
        <Card title="Social pages and apps">
          <div className="grid gap-3 md:grid-cols-2">
            {text("facebook", "Facebook URL")}{text("x", "X (Twitter) URL")}{text("instagram", "Instagram URL")}{text("youtube", "YouTube URL")}{text("linkedin", "LinkedIn URL")}{text("tiktok", "TikTok URL")}{text("whatsappChannel", "WhatsApp channel URL")}{text("telegram", "Telegram URL")}{text("threads", "Threads URL")}
            {text("androidApp", "Android app URL")}{text("iosApp", "iOS app URL")}{text("rss", "RSS URL")}{text("otherSite1", "Another site")}{text("otherSite2", "Another site 2")}
          </div>
          <p className="mt-3 text-sm text-slate-500">These links appear in the website header and footer. To post automatically, connect accounts in <a href="/admin/social" className="text-primary underline">Social media</a>.</p>
        </Card>
      )}
      {tab === "features" && <FeaturesTab s={s} set={set} />}
    </div>
  );
}

function FeaturesTab({ s, set }: { s: SiteSettingsT; set: (p: Partial<SiteSettingsT>) => void }) {
  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <Card title="Website features">
        <ul className="grid gap-2">{FEATURES.map(([k, label]) => <li key={k} className="flex items-center justify-between gap-3 text-sm"><span>{label}</span><button type="button" role="switch" aria-checked={s.features[k] !== false} aria-label={label} onClick={() => set({ features: { ...s.features, [k]: !(s.features[k] !== false) } })} className={cx("relative h-6 w-11 rounded-full transition", s.features[k] !== false ? "bg-mint" : "bg-slate-300")}><span className={cx("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition", s.features[k] !== false ? "left-[1.4rem]" : "left-0.5")} /></button></li>)}</ul>
        <p className="mt-3 text-xs text-slate-500">Save to apply. In the demo, switches apply to the website in this browser.</p>
      </Card>
      <Card title="Demo data">
        <p className="text-sm text-slate-600">Everything you created in this browser (stories, posts, settings) can be cleared to start again with the sample data.</p>
        <Button className="mt-3" tone="danger" icon="RefreshCw" onClick={async () => { if (await confirmBox("Reset all demo data in this browser?", { ok: "Reset", danger: true })) { resetDemoData(); toast("Demo data reset"); } }}>Reset demo data</Button>
      </Card>
    </div>
  );
}

/** Own profile: name, mobile, designation, photo and password. */
export function MyProfile() {
  const session = useSession();
  const staff = useCollection("staff");
  const me = (staff.rows ?? []).find((x) => x.name === session.name);
  const [f, setF] = useState({ name: session.name, mobile: "", designation: "", photo: "", password: "" });
  useEffect(() => { setF((x) => ({ ...x, name: session.name, mobile: String(me?.mobile ?? ""), designation: String(me?.designation ?? ""), photo: String(me?.photo ?? "") })); }, [session.name, me?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const strong = (p: string) => p.length >= 8 && /[A-Z]/.test(p) && /\d/.test(p) && /[^A-Za-z0-9]/.test(p);
  const save = async () => {
    if (f.password && !strong(f.password)) return toast("Password needs 8+ characters with an uppercase letter, a number and a symbol", "warn");
    setSession({ ...session, name: f.name || session.name });
    if (me) await staff.update(me.id, { name: f.name, mobile: f.mobile, designation: f.designation, photo: f.photo });
    setF({ ...f, password: "" });
    toast(f.password ? "Profile saved. Password changes apply once staff sign-in is connected." : "Profile saved");
  };
  return (
    <div>
      <PageHeader title="My profile" icon="User" sub="Your name, contact details and photo as they appear in the admin and on stories you write." />
      <div className="grid gap-5 lg:grid-cols-[20rem_1fr]">
        <Card>
          <div className="grid justify-items-center gap-3 text-center">
            {f.photo ? <StoredImage refId={f.photo} alt="" className="h-28 w-28 !rounded-full" /> : <span className="grid h-28 w-28 place-items-center rounded-full bg-primary-soft text-3xl font-bold text-primary-ink">{session.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}</span>}
            <p className="text-lg font-semibold">{session.name}</p>
            <p className="text-sm text-slate-500">{f.designation || session.role}</p>
            <dl className="w-full divide-y divide-slate-100 text-left text-sm">
              {([["Email", String(me?.email ?? "—")], ["Mobile", f.mobile || "—"], ["Role", session.role], ["Department", String(me?.department ?? "—")], ["Joined", String(me?.joined ?? "—")]] as [string, string][]).map(([k, v]) => <div key={k} className="flex justify-between gap-3 py-2"><dt className="text-slate-500">{k}</dt><dd className="truncate">{v}</dd></div>)}
            </dl>
          </div>
        </Card>
        <Card title="Edit profile">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Name" required><input className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
            <Field label="Email"><input className={inputCls} value={String(me?.email ?? "")} disabled /></Field>
            <Field label="Mobile"><input className={inputCls} value={f.mobile} onChange={(e) => setF({ ...f, mobile: e.target.value })} /></Field>
            <Field label="Designation"><input className={inputCls} value={f.designation} onChange={(e) => setF({ ...f, designation: e.target.value })} /></Field>
            <Field label="Department"><input className={inputCls} value={String(me?.department ?? "")} disabled /></Field>
            <Field label="Role (demo switch)"><select className={inputCls} value={session.role} onChange={(e) => setSession({ ...session, role: e.target.value })}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select></Field>
            <Field label="New password" hint="At least 8 characters with an uppercase letter, a number and a symbol."><input type="password" autoComplete="new-password" className={inputCls} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></Field>
            <Field label="Photo (150×150)"><label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"><Icon name="Upload" size={15} />Choose photo<input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const file = e.target.files?.[0]; if (file) setF({ ...f, photo: await putFile(file) }); }} /></label></Field>
          </div>
          <Button className="mt-4" tone="primary" icon="Save" onClick={save}>Update profile</Button>
        </Card>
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
