"use client";

// Reporter inbox: the full WhatsApp / Messenger conversation with each reporter,
// the AI pipeline that turns it into stories and videos, Manual or Auto mode,
// and a test sender for trying it without WhatsApp. Shared pieces (thread view,
// "Generate…" dialog, source-message card) are also used inside New post and the
// story editor, so every story can be traced back to the messages it came from.
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { DEFAULT_INBOX, importTips, isBusy, loadInbox, mergeTips, partsOf, processTip, replyToReporter, saveInbox, startInboxRunner, viewUrl, type InboxSettings, type InboxStatus, type RunOptions } from "@/lib/inbox/client";
import type { Rec } from "@/lib/store";
import { data, useCollection } from "@/lib/store/client";
import { useSession } from "@/lib/store/session";
import { StoredImage } from "./ai-kit";
import { Icon } from "./icons";
import { Bar, Button, Card, Drawer, Empty, Field, Notice, PageHeader, Pill, Stat, Tabs, askText, cx, fmtDT, inputCls, toast, toneFor } from "./ui";

const SECTIONS = ["national", "politics", "economy", "international", "country", "sports", "entertainment", "education", "health", "technology", "environment", "probash", "opinion", "fact-check", "law-crime"];
const CH: Record<string, { color: string; mark: string }> = { WhatsApp: { color: "#25D366", mark: "WA" }, Messenger: { color: "#0084FF", mark: "M" }, Telegram: { color: "#229ED9", mark: "tg" }, Web: { color: "#64748B", mark: "W" }, Simulated: { color: "#7C3AED", mark: "T" } };

let shared: InboxStatus | null = null;
const listeners = new Set<(s: InboxStatus | null) => void>();

/** Keeps the inbox running in the background while any admin page is open. */
export function InboxRunner() {
  useEffect(() => startInboxRunner((s) => { shared = s; listeners.forEach((f) => f(s)); }), []);
  return null;
}
export function useInboxStatus() {
  const [s, setS] = useState<InboxStatus | null>(shared);
  useEffect(() => { listeners.add(setS); return () => { listeners.delete(setS); }; }, []);
  return [s, setS] as const;
}

export function ChannelBadge({ channel }: { channel: string }) {
  const c = CH[channel] ?? CH.Web;
  return <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[0.7rem] font-bold text-white" style={{ background: c.color }}>{c.mark}</span>;
}

/* ---------- the conversation ---------- */

/** Every message the reporter sent, in order, exactly as received (text, photos, videos, voice notes). */
export function Thread({ tip, max }: { tip: Rec; max?: number }) {
  const parts = partsOf(tip);
  const shown = max ? parts.slice(0, max) : parts;
  return (
    <div className="grid gap-2" aria-label="Messages from the reporter">
      {parts.length > 1 && <p className="text-xs font-semibold text-slate-500">{parts.length} messages in this thread</p>}
      {shown.map((p, i) => (
        <div key={p.id + i} className="max-w-[46rem] rounded-2xl rounded-tl-sm bg-emerald-50 px-3.5 py-2.5 ring-1 ring-emerald-100">
          {p.text ? <p className="whitespace-pre-line text-[0.95rem] text-slate-900">{p.text}</p> : null}
          {p.media.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {p.media.map((m, k) => m.type === "image" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <a key={k} href={viewUrl(m.url)} target="_blank" rel="noopener noreferrer"><img src={viewUrl(m.url)} alt={`Photo ${k + 1} from the reporter`} className="h-24 w-32 rounded-lg object-cover ring-1 ring-emerald-200" /></a>
              ) : m.type === "video" ? <video key={k} src={viewUrl(m.url)} controls className="h-28 rounded-lg bg-black" /> : m.type === "audio" ? <audio key={k} src={viewUrl(m.url)} controls className="h-10" /> : <a key={k} href={viewUrl(m.url)} className="text-sm text-primary underline">File {k + 1}</a>)}
            </div>
          )}
          <p className="mt-1 text-right text-[0.7rem] text-slate-500">{p.at ? new Date(p.at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : ""}</p>
        </div>
      ))}
      {max && parts.length > max ? <p className="text-xs text-slate-500">+ {parts.length - max} more messages</p> : null}
    </div>
  );
}

/* ---------- generate a story from a message, with options ---------- */

export type GenForm = { provider: "default" | "anthropic" | "openai"; instructions: string; section: string; lang: "auto" | "bn" | "en"; video: "default" | "reporter" | "all" | "none"; length: "short" | "medium" | "long" };
export const DEFAULT_GEN: GenForm = { provider: "default", instructions: "", section: "", lang: "auto", video: "default", length: "medium" };

export function toRunOptions(f: GenForm): Omit<RunOptions, "onStep" | "online"> {
  return { provider: f.provider === "default" ? undefined : f.provider, instructions: f.instructions, section: f.section || undefined, lang: f.lang, video: f.video === "default" ? undefined : f.video, length: f.length, forceManual: true };
}

/**
 * Pop-up to make (or re-make) a story from one message thread: shows exactly
 * which messages will be used, lets the editor choose the AI, add instructions,
 * pick a section, language, length and video, and always makes a draft for approval.
 */
export function GenerateDialog({ tip, open, onClose, onRun }: { tip: Rec | null; open: boolean; onClose: () => void; onRun: (f: GenForm) => void }) {
  const [f, setF] = useState<GenForm>(DEFAULT_GEN);
  useEffect(() => { if (open) setF({ ...DEFAULT_GEN, instructions: String(tip?.instructions ?? "") }); }, [open, tip?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (p: Partial<GenForm>) => setF((x) => ({ ...x, ...p }));
  if (!tip) return null;
  const again = !!tip.story;
  return (
    <Drawer open={open} onClose={onClose} wide title={again ? "Generate another version" : "Generate a story"}
      footer={<><Button onClick={onClose}>Cancel</Button><Button tone="ai" icon="Sparkles" onClick={() => { onRun(f); onClose(); }}>{again ? "Generate new draft" : "Generate story"}</Button></>}>
      <div className="grid gap-5 md:grid-cols-[1fr_1fr]">
        <div>
          <p className="mb-2 text-sm font-semibold">The AI will use these messages from {String(tip.fromName || tip.from || "the reporter")}</p>
          <div className="max-h-[50vh] overflow-y-auto pr-1"><Thread tip={tip} /></div>
        </div>
        <div className="grid content-start gap-3">
          {again && <Notice>This makes a <b>new draft</b>. The earlier story stays as it is; you can compare both and publish the one you prefer.</Notice>}
          <Field label="Your instructions to the AI (optional)" hint="e.g. “Keep it under 150 words”, “Lead with the fire service statement”, “Do not mention the shop names”."><textarea rows={4} className={cx(inputCls, "font-bn")} value={f.instructions} onChange={(e) => set({ instructions: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Which AI writes it"><select className={inputCls} value={f.provider} onChange={(e) => set({ provider: e.target.value as GenForm["provider"] })}><option value="default">Default (from AI settings)</option><option value="anthropic">Claude</option><option value="openai">ChatGPT</option></select></Field>
            <Field label="Length"><select className={inputCls} value={f.length} onChange={(e) => set({ length: e.target.value as GenForm["length"] })}><option value="short">Short (~200 words)</option><option value="medium">Medium (~400)</option><option value="long">Long (~700)</option></select></Field>
            <Field label="Section"><select className={inputCls} value={f.section} onChange={(e) => set({ section: e.target.value })}><option value="">Let the AI choose</option>{SECTIONS.map((s) => <option key={s}>{s}</option>)}</select></Field>
            <Field label="Language"><select className={inputCls} value={f.lang} onChange={(e) => set({ lang: e.target.value as GenForm["lang"] })}><option value="auto">Same as the message</option><option value="bn">বাংলা</option><option value="en">English</option></select></Field>
          </div>
          <Field label="Video"><select className={inputCls} value={f.video} onChange={(e) => set({ video: e.target.value as GenForm["video"] })}><option value="default">As set in the inbox</option><option value="reporter">Edit the reporter's video if there is one</option><option value="all">Make a photo video too</option><option value="none">No video</option></select></Field>
          <p className="text-xs text-slate-500">The story is always a draft in the approval queue: nothing is published until you approve it.</p>
        </div>
      </div>
    </Drawer>
  );
}

/** Runs a message through the AI with the dialog's options. */
export function runWithForm(tip: Rec, f: GenForm, o: { online?: boolean; onStep?: (s: string, p?: number) => void } = {}) {
  return processTip(tip, { ...toRunOptions(f), online: o.online, onStep: o.onStep });
}

/** In the story editor: the reporter message(s) this story was written from. */
export function SourceMessage({ tipId, onGenerated }: { tipId: string; onGenerated?: (storyId: string) => void }) {
  const { rows } = useCollection("reporter-tips");
  const [status] = useInboxStatus();
  const [dlg, setDlg] = useState(false);
  const [step, setStep] = useState("");
  const tip = (rows ?? []).find((x) => x.id === tipId || x.tipId === tipId);
  if (!tip) return null;
  return (
    <Card title="Source: reporter message" action={<Link href={`/admin/desk/inbox?tip=${encodeURIComponent(tip.id)}`} className="text-sm text-primary hover:underline">Open in inbox</Link>}>
      <div className="grid gap-3">
        <p className="flex items-center gap-2 text-sm"><ChannelBadge channel={String(tip.channel)} /><span><b>{String(tip.fromName || tip.from || "Reporter")}</b><span className="block text-xs text-slate-500">{String(tip.channel)} · {fmtDT(tip.receivedAt)}{tip.provider ? ` · written by ${String(tip.provider)}` : ""}</span></span></p>
        <div className="max-h-72 overflow-y-auto pr-1"><Thread tip={tip} /></div>
        {tip.instructions ? <p className="rounded-lg bg-violet-50 p-2 text-xs text-violet-900"><b>Your instructions:</b> {String(tip.instructions)}</p> : null}
        {Array.isArray(tip.storyIds) && (tip.storyIds as string[]).length > 1 && <p className="text-xs text-slate-500">{(tip.storyIds as string[]).length} versions were made from this message.</p>}
        <Button size="sm" tone="ai" icon="Sparkles" busy={!!step} onClick={() => setDlg(true)}>{step || "Generate another version"}</Button>
      </div>
      <GenerateDialog tip={tip} open={dlg} onClose={() => setDlg(false)} onRun={async (f) => { const s = await runWithForm(tip, f, { online: !!status?.blob, onStep: setStep }); setStep(""); if (s) { toast("New draft made from the same message"); onGenerated?.(s.id); } }} />
    </Card>
  );
}

/* ================= The inbox page ================= */

export function ReporterInbox() {
  const tips = useCollection("reporter-tips");
  const authors = useCollection("authors");
  const arts = useCollection("articles");
  const youtube = useCollection("social-accounts");
  const session = useSession();
  const router = useRouter();
  const focusTip = useSearchParams().get("tip");
  const [status, setStatus] = useInboxStatus();
  const [s, setS] = useState<InboxSettings>(DEFAULT_INBOX);
  const [tab, setTab] = useState("open");
  const [who, setWho] = useState("");
  const [channel, setChannel] = useState("");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string[]>([]);
  const [sim, setSim] = useState(false);
  const [gen, setGen] = useState<Rec | null>(null);
  const [progress, setProgress] = useState<Record<string, { step: string; p: number }>>({});
  const [checking, setChecking] = useState(false);
  useEffect(() => setS(loadInbox()), []);
  const save = (p: Partial<InboxSettings>) => { const n = { ...s, ...p }; setS(n); saveInbox(n); };

  const check = async () => {
    setChecking(true);
    const r = await importTips().catch(() => ({ added: 0, status: null }));
    if (r.status) setStatus(r.status);
    setChecking(false);
    toast(r.added ? `${r.added} new message${r.added > 1 ? "s" : ""}` : "No new messages", r.added ? "good" : "neutral");
  };
  const run = async (t: Rec, f?: GenForm) => {
    if (isBusy()) toast("Another message is being processed; this one starts next", "warn");
    const onStep = (step: string, p?: number) => setProgress((x) => ({ ...x, [t.id]: { step, p: p ?? x[t.id]?.p ?? 0 } }));
    if (f) await runWithForm(t, f, { online: !!status?.blob, onStep });
    else await processTip(t, { online: !!status?.blob, onStep });
    setProgress((x) => { const n = { ...x }; delete n[t.id]; return n; });
  };
  const approve = async (t: Rec) => {
    if (!t.story) return;
    await data.update("articles", String(t.story), { status: "Published", publishAt: new Date().toISOString().slice(0, 16), updatedBy: session.name });
    await data.update("reporter-tips", t.id, { status: "Published" });
    toast("Published: social media posts and the reporter's notice follow");
  };
  const combine = async () => {
    try {
      await mergeTips(sel);
      setSel([]);
      toast("Combined into one thread: one story will be made from all of it");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not combine", "warn");
    }
  };

  const all = (tips.rows ?? []).slice().sort((a, b) => String(b.lastAt || b.receivedAt).localeCompare(String(a.lastAt || a.receivedAt)));
  const people = useMemo(() => [...new Set(all.map((t) => String(t.fromName || t.from || "")).filter(Boolean))].sort(), [all]); // eslint-disable-line react-hooks/exhaustive-deps
  const needle = q.trim().toLowerCase();
  const filtered = all.filter((t) => (!focusTip || t.id === focusTip) && (!who || String(t.fromName || t.from) === who) && (!channel || t.channel === channel) && (!needle || String(t.text).toLowerCase().includes(needle)));
  const open = filtered.filter((t) => ["Received", "Processing", "Ready for approval", "Needs info", "Failed"].includes(String(t.status)));
  const list = focusTip || tab === "all" ? filtered : tab === "open" ? open : filtered.filter((t) => t.status === tab);
  const ytConnected = (youtube.rows ?? []).some((a) => a.platform === "YouTube channel" && a.status === "Connected");
  const reporters = (authors.rows ?? []).filter((a) => a.whatsapp || a.messengerId);
  const [origin, setOrigin] = useState("https://YOUR-DOMAIN");
  useEffect(() => setOrigin(window.location.origin), []);
  const count = (st: string) => all.filter((t) => t.status === st).length;

  return (
    <div>
      <PageHeader title="Reporter inbox" icon="Inbox" sub="The full conversation with each reporter on WhatsApp or Messenger. AI turns a message into a story with photo and video; you can generate from any message, with your own instructions, as many times as you like."
        actions={<><Button icon="RefreshCw" busy={checking} onClick={check}>Check now</Button><Button tone="primary" icon="Send" onClick={() => setSim(true)}>Test message</Button></>} />

      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Waiting" value={count("Received")} note="new messages" icon="Inbox" tone="info" />
        <Stat label="Ready for approval" value={count("Ready for approval")} note={<Link href="/admin/queue" className="underline">Approval queue</Link>} icon="Columns3" tone="warn" />
        <Stat label="Published from reporters" value={count("Published")} icon="Rocket" tone="good" />
        <Stat label="Failed" value={count("Failed")} icon="TriangleAlert" tone={count("Failed") ? "bad" : "neutral"} />
      </div>

      <div className="mb-5 grid gap-5 xl:grid-cols-[1.3fr_1fr]">
        <Card title="How messages are handled">
          <div className="grid gap-4">
            <div role="radiogroup" aria-label="Mode" className="grid gap-3 sm:grid-cols-2">
              {([["manual", "Manual check", "AI prepares everything (story, photo, video, captions). An editor checks and approves; then it publishes and posts to social media."], ["auto", "Auto news", "Messages from trusted reporters are published and posted straight away. Sensitive stories and held sections still wait for an editor."]] as const).map(([id, t, d]) => (
                <button key={id} type="button" role="radio" aria-checked={s.mode === id} onClick={() => save({ mode: id })} className={cx("rounded-xl border-2 p-3 text-left", s.mode === id ? "border-primary bg-primary-soft/50" : "border-slate-200 hover:border-slate-300")}>
                  <span className="flex items-center gap-2 font-semibold"><Icon name={id === "auto" ? "Zap" : "ShieldCheck"} size={16} />{t}</span>
                  <span className="mt-1 block text-sm text-slate-600">{d}</span>
                </button>
              ))}
            </div>
            {s.mode === "auto" && <Notice tone="warn">Auto mode applies only to reporters marked “Auto-publish allowed” in <Link href="/admin/authors" className="underline">Authors</Link>. Stories with sensitive flags (deaths, minors, court cases, communal issues…), low AI confidence or a held section always wait for an editor.</Notice>}
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 text-sm"><span>Process new messages automatically</span><input type="checkbox" className="h-4 w-4 accent-primary" checked={s.autoProcess} onChange={(e) => save({ autoProcess: e.target.checked })} /></label>
              <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 text-sm"><span>Reply to the reporter (received, ready, published + link)</span><input type="checkbox" className="h-4 w-4 accent-primary" checked={s.reply} onChange={(e) => save({ reply: e.target.checked })} /></label>
              <Field label="Join messages from one reporter into one story" hint="Reporters send text, then photos, then a video. Messages this close together are one thread."><select className={inputCls} value={s.groupMinutes} onChange={(e) => save({ groupMinutes: Number(e.target.value) })}>{[[0, "Never: each message is its own story"], [5, "Within 5 minutes"], [10, "Within 10 minutes"], [30, "Within 30 minutes"], [60, "Within 1 hour"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
              <Field label="Start the AI after the reporter has been quiet for" hint="So it waits for the photos and the video."><select className={inputCls} value={s.waitMinutes} onChange={(e) => save({ waitMinutes: Number(e.target.value) })}>{[[0, "0 minutes (straight away)"], [1, "1 minute"], [2, "2 minutes"], [5, "5 minutes"], [10, "10 minutes"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
              <Field label="Video"><select className={inputCls} value={s.video} onChange={(e) => save({ video: e.target.value as "reporter" })}><option value="reporter">Edit the reporter's video when they send one</option><option value="all">Also make a photo video for every story</option><option value="none">No video</option></select></Field>
              <Field label="Video shape"><select className={inputCls} value={s.format} onChange={(e) => save({ format: e.target.value as "vertical" })}><option value="vertical">Vertical 9:16 (Reels, Shorts, TikTok)</option><option value="landscape">Landscape 16:9 (YouTube, Facebook)</option></select></Field>
              <Field label="Edition"><select className={inputCls} value={s.edition} onChange={(e) => save({ edition: e.target.value as "auto" })}><option value="auto">Same language as the message</option><option value="bn">Always Bangla</option><option value="en">Always English</option></select></Field>
            </div>
            <div>
              <p className="mb-1.5 text-sm font-medium text-slate-700">Sections that always need an editor (even in Auto mode)</p>
              <div className="flex flex-wrap gap-1.5">{SECTIONS.map((x) => <button key={x} type="button" onClick={() => save({ holdSections: s.holdSections.includes(x) ? s.holdSections.filter((y) => y !== x) : [...s.holdSections, x] })} className={cx("rounded-full border px-2.5 py-1 text-xs", s.holdSections.includes(x) ? "border-amber-300 bg-amber-50 text-amber-800" : "border-slate-200 text-slate-500")}>{x}</button>)}</div>
            </div>
            <p className="text-xs text-slate-500">The AI uses Claude; if Claude fails, ChatGPT takes over automatically (and the other way round) when both keys are set. Video editing runs in this browser tab: keep an admin tab open.</p>
          </div>
        </Card>
        <Card title="Connections">
          <ul className="grid gap-2.5 text-sm">
            {([
              ["WhatsApp (reporters' messages)", status?.whatsapp, "WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID"],
              ["Messenger (Facebook Page inbox)", status?.messenger, "MESSENGER_PAGE_TOKEN"],
              ["Webhook security", status?.signed && status?.verifyToken, "META_APP_SECRET, INBOUND_VERIFY_TOKEN"],
              ["Media storage (photos and videos online)", status?.blob, "BLOB_READ_WRITE_TOKEN (Vercel Blob)"],
              ["Speech to text (videos, voice notes)", status?.transcription, "OPENAI_API_KEY"],
              ["YouTube channel", ytConnected, "Connect in Social media → YouTube"],
            ] as [string, boolean | undefined, string][]).map(([n, ok, how]) => (
              <li key={n} className="flex items-start gap-2.5"><Icon name={ok ? "CircleCheck" : "Circle"} size={17} className={cx("mt-0.5 shrink-0", ok ? "text-mint" : "text-slate-300")} /><span><b>{n}</b><span className="block text-xs text-slate-500">{ok ? "Connected" : how}</span></span></li>
            ))}
          </ul>
          <details className="mt-4 rounded-xl bg-slate-50 p-3 text-sm">
            <summary className="cursor-pointer font-semibold">Set up WhatsApp and Messenger</summary>
            <ol className="mt-2 grid list-decimal gap-1.5 pl-5 text-slate-700">
              <li>In Meta for Developers, add <b>WhatsApp</b> (and <b>Messenger</b>) to your app and add the newsroom number / Facebook Page.</li>
              <li>Webhook URL for WhatsApp: <code className="break-all">{origin}/api/inbound/whatsapp</code></li>
              <li>Webhook URL for Messenger: <code className="break-all">{origin}/api/inbound/messenger</code></li>
              <li>Verify token: the value of <code>INBOUND_VERIFY_TOKEN</code>. Subscribe to <code>messages</code>.</li>
              <li>Add the tokens in Vercel → Settings → Environment Variables and redeploy.</li>
              <li>Save each reporter's WhatsApp number in <Link href="/admin/authors" className="text-primary underline">Authors</Link> ({reporters.length} saved).</li>
            </ol>
          </details>
        </Card>
      </div>

      {focusTip ? (
        <div className="mb-3 flex items-center gap-3"><Notice>Showing one message thread.</Notice><Button size="sm" onClick={() => router.push("/admin/desk/inbox")}>Show all messages</Button></div>
      ) : (
        <>
          <div className="mb-3"><Tabs value={tab} onChange={setTab} tabs={[{ id: "open", label: `To do (${open.length})` }, { id: "Ready for approval", label: "Ready for approval" }, { id: "Published", label: "Published" }, { id: "Rejected", label: "Rejected" }, { id: "all", label: `All (${all.length})` }]} /></div>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <select aria-label="Reporter" className={cx(inputCls, "w-auto")} value={who} onChange={(e) => setWho(e.target.value)}><option value="">All reporters</option>{people.map((p) => <option key={p}>{p}</option>)}</select>
            <select aria-label="Channel" className={cx(inputCls, "w-auto")} value={channel} onChange={(e) => setChannel(e.target.value)}><option value="">All channels</option>{Object.keys(CH).map((c) => <option key={c}>{c}</option>)}</select>
            <input aria-label="Search messages" className={cx(inputCls, "max-w-xs")} placeholder="Search the messages" value={q} onChange={(e) => setQ(e.target.value)} />
            <span className="ml-auto" />
            <Button icon="Copy" disabled={sel.length < 2} onClick={combine}>Combine {sel.length > 1 ? `${sel.length} messages` : "selected"} into one story</Button>
          </div>
        </>
      )}
      {tips.rows === null ? <p className="text-sm text-slate-500">Loading…</p> : list.length === 0 ? <Empty icon="Inbox" title="No messages here">Press “Test message” to try it, or connect WhatsApp.</Empty> : (
        <ul className="grid gap-3">
          {list.map((t) => {
            const ids = Array.isArray(t.storyIds) && (t.storyIds as string[]).length ? (t.storyIds as string[]) : t.story ? [String(t.story)] : [];
            const stories = ids.map((id) => (arts.rows ?? []).find((a) => a.id === id)).filter(Boolean) as Rec[];
            const pr = progress[t.id];
            const busy = !!pr || t.status === "Processing";
            return (
              <li key={t.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-start gap-3">
                  <input type="checkbox" aria-label={`Select the messages from ${t.fromName || t.from}`} className="mt-2.5 accent-primary" checked={sel.includes(t.id)} onChange={(e) => setSel(e.target.checked ? [...sel, t.id] : sel.filter((x) => x !== t.id))} />
                  <ChannelBadge channel={String(t.channel)} />
                  <div className="min-w-[16rem] flex-1">
                    <p className="mb-2 flex flex-wrap items-center gap-2 text-sm"><b>{String(t.fromName || t.from || "Unknown sender")}</b><span className="text-slate-500">{String(t.channel)} · {fmtDT(t.lastAt || t.receivedAt)}</span><Pill tone={t.mode === "Auto" ? "ai" : "neutral"}>{String(t.mode)}</Pill>{!t.reporter && <Pill tone="warn">not a saved reporter</Pill>}</p>
                    <Thread tip={t} />
                  </div>
                  <Pill tone={toneFor(String(t.status))}>{String(t.status)}</Pill>
                </div>
                {pr && <div className="mt-3"><p className="mb-1 text-xs text-slate-600">{pr.step}</p><Bar value={Math.round(pr.p * 100)} /></div>}
                {stories.length > 0 && (
                  <div className="mt-3 grid gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">AI {stories.length > 1 ? `stories made from this message (${stories.length})` : "story made from this message"}</p>
                    {stories.map((story, i) => (
                      <div key={story.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 p-3">
                        <span className="w-24 shrink-0">{story.imageRef ? <StoredImage refId={String(story.imageRef)} alt="" className="aspect-[3/2] w-full" /> : null}</span>
                        <div className="min-w-[14rem] flex-1"><p className="text-xs text-slate-500">Version {i + 1}{i === stories.length - 1 && stories.length > 1 ? " (latest)" : ""} · {String(t.provider ?? "")}</p><Link href={`/admin/stories/${story.id}`} className="font-semibold hover:text-primary">{String(story.title)}</Link><p className="line-clamp-2 text-sm text-slate-600">{String(story.summary ?? "")}</p></div>
                        {story.videoRef ? <Pill tone="info"><Icon name="Film" size={12} />video{story.videoUrl ? " online" : " in browser"}</Pill> : null}
                        <Pill tone={toneFor(String(story.status))}>{String(story.status)}</Pill>
                        <Link href={`/admin/stories/${story.id}`} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"><Icon name="PenLine" size={14} />Check & edit</Link>
                        {story.status !== "Published" && i === stories.length - 1 && t.status === "Ready for approval" && <Button size="sm" tone="success" icon="Check" onClick={() => approve(t)}>Approve & publish</Button>}
                      </div>
                    ))}
                  </div>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  {["Received", "Failed", "Needs info"].includes(String(t.status)) && <Button size="sm" tone="ai" icon="Sparkles" busy={busy} onClick={() => run(t)}>Make the story now</Button>}
                  <Button size="sm" icon="Wand2" disabled={busy} onClick={() => setGen(t)}>{stories.length ? "Generate again…" : "Generate…"}</Button>
                  <Button size="sm" tone="ghost" icon="MessageCircle" onClick={async () => { const m = await askText("Message to the reporter", { message: `Sent on ${String(t.channel)} to ${String(t.fromName || t.from)}.`, multiline: true, ok: "Send" }); if (m) { const r = await replyToReporter(t, m); toast(r.ok ? "Sent" : r.note ?? "Not sent", r.ok ? "good" : "warn"); } }}>Reply</Button>
                  {!["Rejected", "Published"].includes(String(t.status)) && <Button size="sm" tone="ghost" icon="X" onClick={() => data.update("reporter-tips", t.id, { status: "Rejected" })}>Reject</Button>}
                </div>
                {t.log ? <details className="mt-2 text-xs text-slate-600"><summary className="cursor-pointer">Processing log</summary><pre className="mt-1 whitespace-pre-wrap rounded-lg bg-slate-50 p-2 font-mono">{String(t.log)}</pre></details> : null}
              </li>
            );
          })}
        </ul>
      )}
      <GenerateDialog tip={gen} open={!!gen} onClose={() => setGen(null)} onRun={(f) => gen && run(gen, f)} />
      <SimulateDrawer open={sim} onClose={() => setSim(false)} reporters={authors.rows ?? []} onSent={check} />
    </div>
  );
}

function SimulateDrawer({ open, onClose, reporters, onSent }: { open: boolean; onClose: () => void; reporters: Rec[]; onSent: () => void }) {
  const [rep, setRep] = useState("");
  const [from, setFrom] = useState("");
  const [channel, setChannel] = useState("WhatsApp");
  const [text, setText] = useState("পটুয়াখালীর কলাপাড়া পৌর বাজারে আজ সকাল ৮টায় আগুন লাগে। ১৫টি দোকান পুড়ে গেছে। ফায়ার সার্ভিসের দুটি ইউনিট দুই ঘণ্টা চেষ্টা করে আগুন নিয়ন্ত্রণে আনে। স্টেশন অফিসার জানান, বৈদ্যুতিক শর্টসার্কিট থেকে আগুনের সূত্রপাত বলে ধারণা। কেউ হতাহত হননি।");
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const r = reporters.find((x) => x.id === rep);
  const send = async () => {
    setBusy(true);
    try {
      const media = await Promise.all(files.map((f) => new Promise<{ dataUrl: string; type: string; name: string }>((res) => { const fr = new FileReader(); fr.onload = () => res({ dataUrl: String(fr.result), type: f.type.startsWith("video") ? "video" : f.type.startsWith("audio") ? "audio" : "image", name: f.name }); fr.readAsDataURL(f); })));
      const res = await fetch("/api/admin/inbox", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ channel: "Simulated", from: from || String(r?.whatsapp ?? "8801700000099"), fromName: String(r?.name ?? "Test reporter"), text, media }) });
      if (!res.ok) throw new Error("Could not send");
      toast(`Test message received as if by ${channel}`);
      onClose();
      setFiles([]);
      onSent();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Failed", "bad");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Drawer open={open} onClose={onClose} title="Send a test message" footer={<><Button onClick={onClose}>Cancel</Button><Button tone="primary" icon="Send" busy={busy} disabled={!text.trim() && !files.length} onClick={send}>Send test message</Button></>}>
      <div className="grid gap-3">
        <Notice>This acts like a reporter's WhatsApp message, so you can try the whole flow before connecting WhatsApp. Messages from the same number a few minutes apart join one thread.</Notice>
        <Field label="Reporter"><select className={inputCls} value={rep} onChange={(e) => setRep(e.target.value)}><option value="">Test reporter (not saved)</option>{reporters.map((a) => <option key={a.id} value={a.id}>{String(a.name)}{a.trust === "Auto-publish allowed" ? " · auto" : ""}</option>)}</select></Field>
        <Field label="From number" hint="Leave empty to use the reporter's WhatsApp number."><input className={inputCls} value={from} onChange={(e) => setFrom(e.target.value)} placeholder="8801700000099" /></Field>
        <Field label="As if sent on"><select className={inputCls} value={channel} onChange={(e) => setChannel(e.target.value)}><option>WhatsApp</option><option>Messenger</option></select></Field>
        <Field label="Message"><textarea rows={6} className={cx(inputCls, "font-bn")} value={text} onChange={(e) => setText(e.target.value)} /></Field>
        <Field label="Photos, video or voice note (up to 4 MB each in this test)"><input type="file" multiple accept="image/*,video/*,audio/*" className="text-sm" onChange={(e) => setFiles([...(e.target.files ?? [])].filter((f) => f.size <= 4 * 1024 * 1024))} /></Field>
        {files.length > 0 && <p className="text-xs text-slate-500">{files.map((f) => f.name).join(", ")}</p>}
      </div>
    </Drawer>
  );
}
