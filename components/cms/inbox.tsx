"use client";

// Reporter inbox: messages from reporters on WhatsApp / Messenger, the AI
// pipeline that turns them into stories and videos, Manual or Auto mode, and
// a test sender for trying it without WhatsApp.
import Link from "next/link";
import { useEffect, useState } from "react";
import { DEFAULT_INBOX, importTips, isBusy, loadInbox, mediaOf, processTip, replyToReporter, saveInbox, startInboxRunner, viewUrl, type InboxSettings, type InboxStatus } from "@/lib/inbox/client";
import type { Rec } from "@/lib/store";
import { data, useCollection } from "@/lib/store/client";
import { useSession } from "@/lib/store/session";
import { StoredImage } from "./ai-kit";
import { Icon } from "./icons";
import { Bar, Button, Card, Drawer, Empty, Field, Notice, PageHeader, Pill, Stat, Tabs, cx, fmtDT, inputCls, toast, toneFor } from "./ui";

const SECTIONS = ["national", "politics", "economy", "international", "country", "sports", "entertainment", "education", "health", "technology", "environment", "probash", "opinion", "fact-check", "law-crime"];
const CH: Record<string, { color: string; mark: string }> = { WhatsApp: { color: "#25D366", mark: "WA" }, Messenger: { color: "#0084FF", mark: "M" }, Telegram: { color: "#229ED9", mark: "tg" }, Web: { color: "#64748B", mark: "W" }, Simulated: { color: "#7C3AED", mark: "T" } };

let shared: InboxStatus | null = null;
const listeners = new Set<(s: InboxStatus | null) => void>();

/** Keeps the inbox running in the background while any admin page is open. */
export function InboxRunner() {
  useEffect(() => startInboxRunner((s) => { shared = s; listeners.forEach((f) => f(s)); }), []);
  return null;
}
function useInboxStatus() {
  const [s, setS] = useState<InboxStatus | null>(shared);
  useEffect(() => { listeners.add(setS); return () => { listeners.delete(setS); }; }, []);
  return [s, setS] as const;
}

function Badge({ channel }: { channel: string }) {
  const c = CH[channel] ?? CH.Web;
  return <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[0.7rem] font-bold text-white" style={{ background: c.color }}>{c.mark}</span>;
}

export function ReporterInbox() {
  const tips = useCollection("reporter-tips");
  const authors = useCollection("authors");
  const arts = useCollection("articles");
  const youtube = useCollection("social-accounts");
  const session = useSession();
  const [status, setStatus] = useInboxStatus();
  const [s, setS] = useState<InboxSettings>(DEFAULT_INBOX);
  const [tab, setTab] = useState("open");
  const [sim, setSim] = useState(false);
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
  const run = async (t: Rec) => {
    if (isBusy()) toast("Another message is being processed; this one starts next", "warn");
    await processTip(t, { online: !!status?.blob, onStep: (step, p) => setProgress((x) => ({ ...x, [t.id]: { step, p: p ?? x[t.id]?.p ?? 0 } })) });
    setProgress((x) => { const n = { ...x }; delete n[t.id]; return n; });
  };
  const approve = async (t: Rec) => {
    if (!t.story) return;
    await data.update("articles", String(t.story), { status: "Published", publishAt: new Date().toISOString().slice(0, 16), updatedBy: session.name });
    await data.update("reporter-tips", t.id, { status: "Published" });
    toast("Published: social media posts and the reporter's notice follow");
  };

  const all = (tips.rows ?? []).slice().sort((a, b) => String(b.receivedAt).localeCompare(String(a.receivedAt)));
  const open = all.filter((t) => ["Received", "Processing", "Ready for approval", "Needs info", "Failed"].includes(String(t.status)));
  const list = tab === "open" ? open : tab === "all" ? all : all.filter((t) => t.status === tab);
  const ytConnected = (youtube.rows ?? []).some((a) => a.platform === "YouTube channel" && a.status === "Connected");
  const reporters = (authors.rows ?? []).filter((a) => a.whatsapp || a.messengerId);
  const [origin, setOrigin] = useState("https://YOUR-DOMAIN");
  useEffect(() => setOrigin(window.location.origin), []);

  return (
    <div>
      <PageHeader title="Reporter inbox" icon="Inbox" sub="Reporters send text, photos, videos or voice notes on WhatsApp or Messenger. AI turns each message into a full story with photo and video; you approve it, or Auto mode publishes it when it is safe."
        actions={<><Button icon="RefreshCw" busy={checking} onClick={check}>Check now</Button><Button tone="primary" icon="Send" onClick={() => setSim(true)}>Test message</Button></>} />

      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Waiting" value={all.filter((t) => t.status === "Received").length} note="new messages" icon="Inbox" tone="info" />
        <Stat label="Ready for approval" value={all.filter((t) => t.status === "Ready for approval").length} note={<Link href="/admin/queue" className="underline">Approval queue</Link>} icon="Columns3" tone="warn" />
        <Stat label="Published from reporters" value={all.filter((t) => t.status === "Published").length} icon="Rocket" tone="good" />
        <Stat label="Failed" value={all.filter((t) => t.status === "Failed").length} icon="TriangleAlert" tone={all.some((t) => t.status === "Failed") ? "bad" : "neutral"} />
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

      <div className="mb-3"><Tabs value={tab} onChange={setTab} tabs={[{ id: "open", label: `To do (${open.length})` }, { id: "Ready for approval", label: "Ready for approval" }, { id: "Published", label: "Published" }, { id: "Rejected", label: "Rejected" }, { id: "all", label: `All (${all.length})` }]} /></div>
      {tips.rows === null ? <p className="text-sm text-slate-500">Loading…</p> : list.length === 0 ? <Empty icon="Inbox" title="No messages here">Press “Test message” to try it, or connect WhatsApp.</Empty> : (
        <ul className="grid gap-3">
          {list.map((t) => {
            const story = (arts.rows ?? []).find((a) => a.id === t.story);
            const pr = progress[t.id];
            const media = mediaOf(t);
            return (
              <li key={t.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-start gap-3">
                  <Badge channel={String(t.channel)} />
                  <div className="min-w-[16rem] flex-1">
                    <p className="flex flex-wrap items-center gap-2 text-sm"><b>{String(t.fromName || t.from || "Unknown sender")}</b><span className="text-slate-500">{String(t.channel)} · {fmtDT(t.receivedAt)}</span><Pill tone={t.mode === "Auto" ? "ai" : "neutral"}>{String(t.mode)}</Pill>{!t.reporter && <Pill tone="warn">not a saved reporter</Pill>}</p>
                    <p className="mt-1.5 whitespace-pre-line text-[0.95rem]">{String(t.text || t.summary)}</p>
                    {media.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {media.map((m, i) => m.type === "image" ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <a key={i} href={viewUrl(m.url)} target="_blank" rel="noopener noreferrer"><img src={viewUrl(m.url)} alt="" className="h-24 w-32 rounded-lg object-cover ring-1 ring-slate-200" /></a>
                        ) : m.type === "video" ? <video key={i} src={viewUrl(m.url)} controls className="h-24 rounded-lg bg-black" /> : m.type === "audio" ? <audio key={i} src={viewUrl(m.url)} controls className="h-10" /> : <a key={i} href={viewUrl(m.url)} className="text-sm text-primary underline">File {i + 1}</a>)}
                      </div>
                    )}
                  </div>
                  <Pill tone={toneFor(String(t.status))}>{String(t.status)}</Pill>
                </div>
                {pr && <div className="mt-3"><p className="mb-1 text-xs text-slate-600">{pr.step}</p><Bar value={Math.round(pr.p * 100)} /></div>}
                {story && (
                  <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 p-3">
                    <span className="w-28 shrink-0">{story.imageRef ? <StoredImage refId={String(story.imageRef).startsWith("stock:") ? String(story.imageRef) : String(story.imageRef)} alt="" className="aspect-[3/2] w-full" /> : null}</span>
                    <div className="min-w-[14rem] flex-1"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">AI story · {String(t.provider ?? "")}</p><Link href={`/admin/stories/${story.id}`} className="font-semibold hover:text-primary">{String(story.title)}</Link><p className="line-clamp-2 text-sm text-slate-600">{String(story.summary ?? "")}</p></div>
                    {story.videoRef ? <Pill tone="info"><Icon name="Film" size={12} />video{story.videoUrl ? " online" : " in browser"}</Pill> : null}
                    <Pill tone={toneFor(String(story.status))}>{String(story.status)}</Pill>
                  </div>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  {["Received", "Failed", "Needs info"].includes(String(t.status)) && <Button size="sm" tone="ai" icon="Sparkles" busy={!!pr} onClick={() => run(t)}>Make the story now</Button>}
                  {t.status === "Ready for approval" && story && <Button size="sm" tone="success" icon="Check" onClick={() => approve(t)}>Approve & publish</Button>}
                  {story && <Link href={`/admin/stories/${story.id}`} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"><Icon name="PenLine" size={14} />Check & edit</Link>}
                  <Button size="sm" tone="ghost" icon="MessageCircle" onClick={async () => { const m = prompt("Message to the reporter"); if (m) { const r = await replyToReporter(t, m); toast(r.ok ? "Sent" : r.note ?? "Not sent", r.ok ? "good" : "warn"); } }}>Reply</Button>
                  {!["Rejected", "Published"].includes(String(t.status)) && <Button size="sm" tone="ghost" icon="X" onClick={() => data.update("reporter-tips", t.id, { status: "Rejected" })}>Reject</Button>}
                </div>
                {t.log ? <details className="mt-2 text-xs text-slate-600"><summary className="cursor-pointer">Processing log</summary><pre className="mt-1 whitespace-pre-wrap rounded-lg bg-slate-50 p-2 font-mono">{String(t.log)}</pre></details> : null}
              </li>
            );
          })}
        </ul>
      )}
      <SimulateDrawer open={sim} onClose={() => setSim(false)} reporters={authors.rows ?? []} onSent={check} />
    </div>
  );
}

function SimulateDrawer({ open, onClose, reporters, onSent }: { open: boolean; onClose: () => void; reporters: Rec[]; onSent: () => void }) {
  const [rep, setRep] = useState("");
  const [channel, setChannel] = useState("WhatsApp");
  const [text, setText] = useState("পটুয়াখালীর কলাপাড়া পৌর বাজারে আজ সকাল ৮টায় আগুন লাগে। ১৫টি দোকান পুড়ে গেছে। ফায়ার সার্ভিসের দুটি ইউনিট দুই ঘণ্টা চেষ্টা করে আগুন নিয়ন্ত্রণে আনে। স্টেশন অফিসার জানান, বৈদ্যুতিক শর্টসার্কিট থেকে আগুনের সূত্রপাত বলে ধারণা। কেউ হতাহত হননি।");
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const r = reporters.find((x) => x.id === rep);
  const send = async () => {
    setBusy(true);
    try {
      const media = await Promise.all(files.map((f) => new Promise<{ dataUrl: string; type: string; name: string }>((res) => { const fr = new FileReader(); fr.onload = () => res({ dataUrl: String(fr.result), type: f.type.startsWith("video") ? "video" : f.type.startsWith("audio") ? "audio" : "image", name: f.name }); fr.readAsDataURL(f); })));
      const res = await fetch("/api/admin/inbox", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ channel: "Simulated", from: String(r?.whatsapp ?? "8801700000099"), fromName: String(r?.name ?? "Test reporter"), text, media }) });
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
    <Drawer open={open} onClose={onClose} title="Send a test message">
      <div className="grid gap-3">
        <Notice>This acts like a reporter's WhatsApp message, so you can try the whole flow before connecting WhatsApp.</Notice>
        <Field label="Reporter"><select className={inputCls} value={rep} onChange={(e) => setRep(e.target.value)}><option value="">Test reporter (not saved)</option>{reporters.map((a) => <option key={a.id} value={a.id}>{String(a.name)}{a.trust === "Auto-publish allowed" ? " · auto" : ""}</option>)}</select></Field>
        <Field label="As if sent on"><select className={inputCls} value={channel} onChange={(e) => setChannel(e.target.value)}><option>WhatsApp</option><option>Messenger</option></select></Field>
        <Field label="Message"><textarea rows={6} className={cx(inputCls, "font-bn")} value={text} onChange={(e) => setText(e.target.value)} /></Field>
        <Field label="Photos, video or voice note (up to 4 MB each in this test)"><input type="file" multiple accept="image/*,video/*,audio/*" className="text-sm" onChange={(e) => setFiles([...(e.target.files ?? [])].filter((f) => f.size <= 4 * 1024 * 1024))} /></Field>
        {files.length > 0 && <p className="text-xs text-slate-500">{files.map((f) => f.name).join(", ")}</p>}
        <Button tone="primary" icon="Send" busy={busy} disabled={!text.trim() && !files.length} onClick={send}>Send test message</Button>
      </div>
    </Drawer>
  );
}
