"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { can, getResource, type Rec } from "@/lib/store";
import { useCollection } from "@/lib/store/client";
import { useSession } from "@/lib/store/session";
import { Icon } from "./icons";
import { Button, Card, Field, Notice, PageHeader, Pill, cx, fmtDT, inputCls, toast } from "./ui";
import { contextLines, GenerateWithAi, specOf } from "./ai-field";

const COLUMNS: { id: string; label: string; statuses: string[]; tone: string }[] = [
  { id: "draft", label: "Drafts", statuses: ["Assigned", "Draft", "Revision required"], tone: "border-slate-300" },
  { id: "review", label: "In review", statuses: ["Submitted", "Under review"], tone: "border-amber-400" },
  { id: "fact", label: "Fact checking", statuses: ["Fact checking"], tone: "border-violet-400" },
  { id: "legal", label: "Legal review", statuses: ["Legal review"], tone: "border-red-400" },
  { id: "ready", label: "Approved / scheduled", statuses: ["Approved", "Scheduled", "Embargoed"], tone: "border-primary" },
  { id: "live", label: "Published today", statuses: ["Published", "Updated", "Corrected"], tone: "border-mint" },
];

export function ApprovalQueue() {
  const { rows, update } = useCollection("articles");
  const session = useSession();
  const r = getResource("articles")!;
  const canPublish = can(session.role, "publish", r);
  const [edition, setEdition] = useState("");
  const [aiOnly, setAiOnly] = useState(false);
  const day = new Date().toISOString().slice(0, 10);
  const all = (rows ?? []).filter((a) => (!edition || a.edition === edition) && (!aiOnly || a.aiAssisted || a.origin === "ai"));
  const inCol = (c: (typeof COLUMNS)[number]) => all.filter((a) => c.statuses.includes(String(a.status)) && (c.id !== "live" || String(a.updatedAt).slice(0, 10) === day || String(a.publishAt).slice(0, 10) === day));

  const Card1 = ({ a }: { a: Rec }) => (
    <li className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
      <Link href={`/admin/stories/${a.id}`} className={cx("line-clamp-3 text-sm font-semibold text-slate-900 hover:text-primary-ink", a.edition === "bn" && "font-bn")}>{String(a.title)}</Link>
      <div className="mt-2 flex flex-wrap items-center gap-1">
        <Pill>{String(a.edition).toUpperCase()}</Pill><Pill>{String(a.section)}</Pill>
        {(a.aiAssisted || a.origin === "ai") && <Pill tone="ai"><Icon name="Sparkles" size={11} />AI</Pill>}
        {Array.isArray(a.flags) && (a.flags as string[]).length > 0 && <Pill tone="bad">{(a.flags as string[]).length} flag{(a.flags as string[]).length > 1 ? "s" : ""}</Pill>}
        {a.priority === "Breaking" && <Pill tone="bad">Breaking</Pill>}
      </div>
      <p className="mt-1.5 text-xs text-slate-500">{String(a.author ?? "")} · {fmtDT(a.updatedAt)}</p>
      <div className="mt-2 flex flex-wrap gap-1">
        {["Submitted", "Under review", "Fact checking", "Legal review"].includes(String(a.status)) && canPublish && <>
          <Button size="sm" tone="primary" onClick={async () => { await update(a.id, { status: "Approved" }); toast("Approved"); }}>Approve</Button>
          <Button size="sm" onClick={async () => { await update(a.id, { status: "Revision required" }); toast("Sent back for changes", "warn"); }}>Send back</Button>
        </>}
        {["Approved", "Scheduled"].includes(String(a.status)) && canPublish && <Button size="sm" tone="success" onClick={async () => { await update(a.id, { status: "Published", publishAt: new Date().toISOString().slice(0, 16) }); toast("Published"); }}>Publish</Button>}
        {["Draft", "Revision required"].includes(String(a.status)) && <Button size="sm" onClick={async () => { await update(a.id, { status: "Submitted" }); toast("Submitted"); }}>Submit</Button>}
      </div>
    </li>
  );

  return (
    <div>
      <PageHeader title="Approval queue" icon="Columns3" sub="Every story on its way to the website. AI drafts land in Drafts or In review; sensitive stories go to fact checking or legal review automatically."
        actions={<>
          <select aria-label="Edition" className={cx(inputCls, "w-auto")} value={edition} onChange={(e) => setEdition(e.target.value)}><option value="">Both editions</option><option value="bn">বাংলা</option><option value="en">English</option></select>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-primary" checked={aiOnly} onChange={(e) => setAiOnly(e.target.checked)} />AI stories only</label>
          <Link href="/admin/stories/new" className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-sm font-medium text-white hover:bg-primary-ink"><Icon name="Plus" size={15} />New story</Link>
        </>} />
      {!canPublish && <Notice tone="info">Your role ({session.role}) can submit stories; approving and publishing needs an Editor-in-Chief, Executive Editor or Shift-in-charge.</Notice>}
      <div className="mt-4 grid gap-4 overflow-x-auto pb-2 lg:grid-cols-3 2xl:grid-cols-6">
        {COLUMNS.map((c) => {
          const items = inCol(c);
          return (
            <section key={c.id} className={cx("min-w-[16rem] rounded-2xl border-t-4 bg-slate-100/70 p-3", c.tone)}>
              <h2 className="mb-2 flex items-center justify-between text-sm font-semibold text-slate-700">{c.label}<span className="rounded-full bg-white px-2 text-xs">{items.length}</span></h2>
              <ul className="grid max-h-[70vh] gap-2 overflow-y-auto">{items.slice(0, 40).map((a) => <Card1 key={a.id} a={a} />)}</ul>
              {items.length === 0 && <p className="py-6 text-center text-xs text-slate-400">Empty</p>}
            </section>
          );
        })}
      </div>
    </div>
  );
}

const HP_KEY = "tn:homepage";
type Layout = { lead: string; top: string[]; emergency: boolean; emergencyText: string };

export function HomepageCuration() {
  const arts = useCollection("articles");
  const breaking = useCollection("breaking");
  const [edition, setEdition] = useState<"bn" | "en">("bn");
  const [layout, setLayout] = useState<Layout>({ lead: "", top: [], emergency: false, emergencyText: "" });
  const [headline, setHeadline] = useState("");
  const [hours, setHours] = useState(3);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(`${HP_KEY}:${edition}`);
      setLayout(raw ? JSON.parse(raw) : { lead: "", top: [], emergency: false, emergencyText: "" });
    } catch {
      /* ignore */
    }
  }, [edition]);
  const save = (l: Layout) => {
    setLayout(l);
    try {
      localStorage.setItem(`${HP_KEY}:${edition}`, JSON.stringify(l));
    } catch {
      /* ignore */
    }
  };
  const pub = (arts.rows ?? []).filter((a) => a.edition === edition && /Published|Updated|Corrected/.test(String(a.status))).sort((a, b) => String(b.publishAt ?? b.updatedAt).localeCompare(String(a.publishAt ?? a.updatedAt)));
  const byId = (id: string) => pub.find((a) => a.id === id);
  const live = (breaking.rows ?? []).filter((b) => b.state === "Live" && b.edition === edition);

  return (
    <div>
      <PageHeader title="Homepage & breaking" icon="Home" sub="Choose the lead and top stories, run breaking banners with automatic expiry, and switch on emergency mode during disasters."
        actions={<select aria-label="Edition" className={cx(inputCls, "w-auto")} value={edition} onChange={(e) => setEdition(e.target.value as "bn")}><option value="bn">বাংলা edition</option><option value="en">English edition</option></select>} />
      <div className="grid gap-5 xl:grid-cols-[1fr_24rem]">
        <div className="grid content-start gap-5">
          <Card title="Lead story">
            <select aria-label="Lead story" className={inputCls} value={layout.lead} onChange={(e) => save({ ...layout, lead: e.target.value })}><option value="">Automatic (latest breaking or newest story)</option>{pub.slice(0, 50).map((a) => <option key={a.id} value={a.id}>{String(a.title).slice(0, 90)}</option>)}</select>
            {layout.lead && byId(layout.lead) && <p className={cx("mt-3 text-lg font-bold", edition === "bn" && "font-bn")}>{String(byId(layout.lead)!.title)}</p>}
          </Card>
          <Card title={`Top stories (${layout.top.length}/6)`}>
            <ol className="grid gap-2">
              {layout.top.map((id, i) => (
                <li key={id} className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-sm">
                  <span className="w-5 font-bold text-slate-400">{i + 1}</span>
                  <span className={cx("min-w-0 flex-1 truncate", edition === "bn" && "font-bn")}>{String(byId(id)?.title ?? id)}</span>
                  <Button size="sm" tone="ghost" disabled={i === 0} onClick={() => { const t = [...layout.top]; [t[i - 1], t[i]] = [t[i], t[i - 1]]; save({ ...layout, top: t }); }} aria-label="Move up">↑</Button>
                  <Button size="sm" tone="ghost" onClick={() => save({ ...layout, top: layout.top.filter((x) => x !== id) })} aria-label="Remove"><Icon name="X" size={14} /></Button>
                </li>
              ))}
            </ol>
            {layout.top.length < 6 && <select aria-label="Add a top story" className={cx(inputCls, "mt-3")} value="" onChange={(e) => e.target.value && save({ ...layout, top: [...layout.top, e.target.value] })}><option value="">Add a story…</option>{pub.filter((a) => !layout.top.includes(a.id) && a.id !== layout.lead).slice(0, 60).map((a) => <option key={a.id} value={a.id}>{String(a.title).slice(0, 90)}</option>)}</select>}
            <p className="mt-2 text-xs text-slate-500">Saved per edition in this browser for the demo; with a database this becomes the homepage layout the website reads.</p>
          </Card>
        </div>
        <div className="grid content-start gap-5">
          <Card title="Breaking banner">
            <div className="grid gap-3">
              <Field label="Headline" action={<GenerateWithAi spec={specOf("headline", { resource: "breaking", lang: edition === "en" ? "en" : "bn" })} context={() => contextLines([["Headline", headline]])} value={headline} onResult={setHeadline} />}><input className={cx(inputCls, edition === "bn" && "font-bn")} value={headline} onChange={(e) => setHeadline(e.target.value)} /></Field>
              <Field label="Expires after"><select className={inputCls} value={hours} onChange={(e) => setHours(Number(e.target.value))}>{[1, 3, 6, 12, 24].map((h) => <option key={h} value={h}>{h} hour{h > 1 ? "s" : ""}</option>)}</select></Field>
              <Button tone="danger" icon="Siren" disabled={!headline.trim()} onClick={async () => { await breaking.create({ headline, edition, priority: "Breaking", expiresAt: new Date(Date.now() + hours * 3600000).toISOString().slice(0, 16), state: "Live", pushSent: false }); setHeadline(""); toast("Breaking banner is live"); }}>Go live</Button>
              <ul className="grid gap-2 text-sm">{live.map((b) => <li key={b.id} className="flex items-start justify-between gap-2 rounded-xl bg-red-50 px-3 py-2"><span className={cx("min-w-0", edition === "bn" && "font-bn")}>{String(b.headline)}<span className="block text-xs text-red-700">until {fmtDT(b.expiresAt)}</span></span><Button size="sm" onClick={async () => { await breaking.update(b.id, { state: "Expired" }); toast("Expired"); }}>Expire</Button></li>)}</ul>
            </div>
          </Card>
          <Card title="Emergency mode">
            <div className="grid gap-3 text-sm">
              <p className="text-slate-600">For cyclones, floods or major incidents: the homepage shows a lightweight emergency strip with helplines and the live blog, and ads in sensitive slots are switched to public-service messages.</p>
              <Field label="Emergency message"><input className={cx(inputCls, edition === "bn" && "font-bn")} value={layout.emergencyText} onChange={(e) => save({ ...layout, emergencyText: e.target.value })} placeholder="e.g. ঘূর্ণিঝড় সতর্কতা: জরুরি নম্বর ৯৯৯" /></Field>
              <Button tone={layout.emergency ? "secondary" : "danger"} icon="TriangleAlert" onClick={() => { save({ ...layout, emergency: !layout.emergency }); toast(layout.emergency ? "Emergency mode off" : "Emergency mode on", layout.emergency ? "good" : "warn"); }}>{layout.emergency ? "Turn off emergency mode" : "Turn on emergency mode"}</Button>
              {layout.emergency && <Notice tone="bad">Emergency mode is on for the {edition === "bn" ? "Bangla" : "English"} edition.</Notice>}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
