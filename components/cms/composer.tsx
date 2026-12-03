"use client";

// The "Start with…" panel at the top of New post. Every way a story begins is
// here, so one screen manages all news:
//   • Write it yourself       – the editor below
//   • AI Writer               – a brief or source text becomes the draft
//   • Reporter messages       – WhatsApp / Messenger threads become a draft
//   • Autopilot               – drafts the schedule already made, and run it now
// Whatever way it starts, the story ends up in the same editor, with the same
// checklist, approval and publishing.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { aiText, autoPhoto, AiCallError } from "@/lib/ai/client";
import { AUTO_PUBLISH_ALLOWED, FEATURED_IMAGE_MODES, SECTIONS, publishDecision } from "@/lib/ai/config";
import type { TaskOutput } from "@/lib/ai/tasks";
import type { Rec } from "@/lib/store";
import { useCollection } from "@/lib/store/client";
import { useAiSettings } from "./ai-kit";
import { runPipeline } from "./autopilot";
import type { Draft } from "./editor";
import { DEFAULT_GEN, GenerateDialog, Thread, runWithForm, useInboxStatus, type GenForm } from "./inbox";
import { Icon } from "./icons";
import { Button, Field, Notice, Pill, Tabs, cx, fmtDT, inputCls, toast, toneFor } from "./ui";

type Mode = "write" | "ai" | "reporter" | "autopilot";
const TABS: { id: Mode; label: string }[] = [
  { id: "write", label: "Write it yourself" },
  { id: "ai", label: "AI Writer" },
  { id: "reporter", label: "Reporter messages" },
  { id: "autopilot", label: "Autopilot" },
];

export function StartPanel({ lang, onFill }: { lang: "bn" | "en"; onFill: (patch: Partial<Draft>) => void }) {
  const [mode, setMode] = useState<Mode>("write");
  const tips = useCollection("reporter-tips");
  const arts = useCollection("articles");
  const waiting = (tips.rows ?? []).filter((t) => ["Received", "Ready for approval", "Failed", "Needs info"].includes(String(t.status))).length;
  const drafts = (arts.rows ?? []).filter((a) => a.via === "Autopilot" && ["Submitted", "Draft"].includes(String(a.status))).length;
  return (
    <section aria-label="Start a story" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,.04)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-slate-700">Start with…</p>
        <Tabs value={mode} onChange={(v) => setMode(v as Mode)} tabs={TABS.map((t) => ({ id: t.id, label: <span className="flex items-center gap-1.5">{t.label}{t.id === "reporter" && waiting > 0 && <Pill tone="info">{waiting}</Pill>}{t.id === "autopilot" && drafts > 0 && <Pill tone="ai">{drafts}</Pill>}</span> }))} />
      </div>
      {mode === "write" && <p className="mt-3 text-sm text-slate-500">Write directly in the editor below. The AI assistant on the right can help with headlines, SEO, translation and fact-checking at any time.</p>}
      {mode === "ai" && <AiWriterTab lang={lang} onFill={onFill} />}
      {mode === "reporter" && <ReporterTab />}
      {mode === "autopilot" && <AutopilotTab />}
    </section>
  );
}

/* ---------- AI Writer ---------- */

function AiWriterTab({ lang: initial, onFill }: { lang: "bn" | "en"; onFill: (patch: Partial<Draft>) => void }) {
  const [settings] = useAiSettings();
  const [brief, setBrief] = useState("");
  const [sources, setSources] = useState("");
  const [lang, setLang] = useState<"bn" | "en">(initial);
  const [section, setSection] = useState("");
  const [length, setLength] = useState<"short" | "medium" | "long">("medium");
  const [provider, setProvider] = useState<"anthropic" | "openai">(settings.textProvider);
  const [image, setImage] = useState(settings.featuredImage === "photo");
  const [topic, setTopic] = useState("");
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [done, setDone] = useState<{ art: TaskOutput<"article">; note: string } | null>(null);

  const write = async () => {
    setErr("");
    if (brief.trim().length < 20) return setErr("Write a brief or paste the source text (at least a sentence or two).");
    try {
      setBusy("Writing the story…");
      const r = await aiText("article", { language: lang, brief, sources, length, ...(section ? { section } : {}) }, { provider, title: `Article: ${brief.slice(0, 60)}` });
      const art = r.output;
      let pic = { imageRef: "", imageAlt: art.imageAlt, imageCredit: "" };
      if (image) {
        setBusy("Finding a matching photo…");
        const p = await autoPhoto({ query: art.photoQuery, title: art.headline, section: art.section, tags: art.tags, summary: art.standfirst, lang });
        if (p) pic = p;
      }
      onFill({
        title: art.headline, kicker: art.kicker, summary: art.standfirst, body: art.body.join("\n\n"), edition: lang, section: art.section, tags: art.tags, district: art.district,
        seoTitle: art.seoTitle, metaDescription: art.metaDescription, slug: art.slug, sources, flags: art.sensitivity, aiAssisted: true, ...pic,
      });
      const d = publishDecision({ section: art.section, topic: topic || undefined, sensitivity: art.sensitivity, confidence: art.confidence, settings });
      setDone({ art, note: d.auto ? `Low-risk: ${d.reason}` : d.reason });
      toast("Draft written: check it in the editor below");
    } catch (e) {
      setErr(e instanceof AiCallError ? e.message : "Something went wrong. Try again.");
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="mt-3 grid gap-3">
      <div className="grid gap-3 lg:grid-cols-[1.4fr_1fr]">
        <Field label="Brief or source text" hint="A few lines of facts, a press release or agency copy. The AI writes only from what you give it."><textarea rows={5} className={cx(inputCls, lang === "bn" && "font-bn")} value={brief} onChange={(e) => setBrief(e.target.value)} placeholder="কী ঘটেছে, কোথায়, কখন, কে বলেছেন…" /></Field>
        <Field label="Sources (links or names, one per line)"><textarea rows={5} className={inputCls} value={sources} onChange={(e) => setSources(e.target.value)} /></Field>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Field label="Language"><select className={inputCls} value={lang} onChange={(e) => setLang(e.target.value as "bn")}><option value="bn">বাংলা</option><option value="en">English</option></select></Field>
        <Field label="Section"><select className={inputCls} value={section} onChange={(e) => setSection(e.target.value)}><option value="">AI chooses</option>{SECTIONS.map((s) => <option key={s}>{s}</option>)}</select></Field>
        <Field label="Length"><select className={inputCls} value={length} onChange={(e) => setLength(e.target.value as "short")}><option value="short">Short (~200 words)</option><option value="medium">Medium (~400)</option><option value="long">Long (~700)</option></select></Field>
        <Field label="Writer"><select className={inputCls} value={provider} onChange={(e) => setProvider(e.target.value as "anthropic")}><option value="anthropic">Claude</option><option value="openai">ChatGPT</option></select></Field>
        <Field label="Low-risk topic" hint="Only for the auto-publish check."><select className={inputCls} value={topic} onChange={(e) => setTopic(e.target.value)}><option value="">None (normal news)</option>{AUTO_PUBLISH_ALLOWED.map((t) => <option key={t}>{t}</option>)}</select></Field>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-primary" checked={image} onChange={(e) => setImage(e.target.checked)} />Attach a matching {FEATURED_IMAGE_MODES[0].label.split(" (")[0].toLowerCase()}</label>
        <Button tone="ai" icon="Sparkles" busy={!!busy} onClick={write}>{busy || "Write the story into the editor"}</Button>
        <Link href="/admin/ai/writer" className="text-sm text-primary hover:underline">Open the full AI Writer</Link>
      </div>
      {err && <Notice tone="bad">{err}</Notice>}
      {done && (
        <div className="grid gap-2 rounded-xl bg-violet-50 p-3 text-sm ring-1 ring-violet-100">
          <p className="font-semibold text-violet-900">Draft is in the editor. Before you publish:</p>
          {done.art.claimsToVerify.length > 0 ? <ul className="list-disc pl-5 text-violet-900">{done.art.claimsToVerify.map((c) => <li key={c}>Verify: {c}</li>)}</ul> : <p className="text-violet-900">No claims flagged.</p>}
          <p className="text-xs text-violet-800">AI confidence: {done.art.confidence}. {done.note}</p>
        </div>
      )}
    </div>
  );
}

/* ---------- Reporter messages ---------- */

function ReporterTab() {
  const tips = useCollection("reporter-tips");
  const arts = useCollection("articles");
  const [status] = useInboxStatus();
  const router = useRouter();
  const [who, setWho] = useState("");
  const [showUsed, setShowUsed] = useState(false);
  const [gen, setGen] = useState<Rec | null>(null);
  const [step, setStep] = useState<Record<string, string>>({});
  const all = (tips.rows ?? []).slice().sort((a, b) => String(b.lastAt || b.receivedAt).localeCompare(String(a.lastAt || a.receivedAt)));
  const people = useMemo(() => [...new Set(all.map((t) => String(t.fromName || t.from || "")).filter(Boolean))].sort(), [all]); // eslint-disable-line react-hooks/exhaustive-deps
  const list = all.filter((t) => (showUsed || !t.story) && t.status !== "Rejected" && (!who || String(t.fromName || t.from) === who)).slice(0, 8);

  const run = async (t: Rec, f: GenForm) => {
    const s = await runWithForm(t, f, { online: !!status?.blob, onStep: (x) => setStep((m) => ({ ...m, [t.id]: x })) });
    setStep((m) => { const n = { ...m }; delete n[t.id]; return n; });
    if (s) { toast("Draft ready: opening it in the editor"); router.push(`/admin/stories/${s.id}`); }
    else toast("The AI could not make this story: see the log in the reporter inbox", "bad");
  };

  return (
    <div className="mt-3 grid gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <select aria-label="Reporter" className={cx(inputCls, "w-auto")} value={who} onChange={(e) => setWho(e.target.value)}><option value="">All reporters</option>{people.map((p) => <option key={p}>{p}</option>)}</select>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-primary" checked={showUsed} onChange={(e) => setShowUsed(e.target.checked)} />Also show messages that already have a story</label>
        <Link href="/admin/desk/inbox" className="ml-auto text-sm text-primary hover:underline">Open the full reporter inbox</Link>
      </div>
      {list.length === 0 ? <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">No new reporter messages. They appear here as soon as a reporter writes on WhatsApp or Messenger.</p> : (
        <ul className="grid gap-3">
          {list.map((t) => {
            const story = (arts.rows ?? []).find((a) => a.id === t.story);
            return (
              <li key={t.id} className="rounded-xl border border-slate-200 p-3">
                <div className="flex flex-wrap items-center gap-2 text-sm"><b>{String(t.fromName || t.from || "Reporter")}</b><span className="text-slate-500">{String(t.channel)} · {fmtDT(t.lastAt || t.receivedAt)}</span><Pill tone={toneFor(String(t.status))}>{String(t.status)}</Pill></div>
                <div className="mt-2 max-h-44 overflow-y-auto pr-1"><Thread tip={t} max={3} /></div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Button size="sm" tone="ai" icon="Sparkles" busy={!!step[t.id] || t.status === "Processing"} onClick={() => setGen(t)}>{story ? "Generate another version…" : "Generate a story from this…"}</Button>
                  {story && <Link href={`/admin/stories/${story.id}`} className="text-sm text-primary hover:underline">Open the story made from it</Link>}
                  {step[t.id] && <span className="text-xs text-slate-500">{step[t.id]}</span>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <GenerateDialog tip={gen} open={!!gen} onClose={() => setGen(null)} onRun={(f) => gen && run(gen, f ?? DEFAULT_GEN)} />
    </div>
  );
}

/* ---------- Autopilot ---------- */

function AutopilotTab() {
  const pipelines = useCollection("pipelines");
  const arts = useCollection("articles");
  const [settings] = useAiSettings();
  const [running, setRunning] = useState("");
  const drafts = (arts.rows ?? []).filter((a) => a.via === "Autopilot").sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt))).slice(0, 8);
  const active = (pipelines.rows ?? []).filter((p) => p.status === "Active").slice(0, 6);
  const run = async (p: Rec) => {
    setRunning(p.id);
    try {
      const res = await runPipeline(p, settings, () => {});
      toast(`${String(p.name)}: ${res.summary}`);
    } catch (e) {
      toast(e instanceof Error ? e.message : "The pipeline failed", "bad");
    }
    setRunning("");
  };
  return (
    <div className="mt-3 grid gap-4 lg:grid-cols-2">
      <div>
        <p className="mb-2 text-sm font-semibold">Made by Autopilot, waiting for you</p>
        {drafts.length === 0 ? <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">Nothing yet. Run a pipeline on the right, or let the schedule run.</p> : (
          <ul className="grid gap-2">{drafts.map((a) => <li key={a.id} className="flex items-center gap-2 rounded-xl border border-slate-200 p-2.5 text-sm"><Link href={`/admin/stories/${a.id}`} className="min-w-0 flex-1 truncate font-medium hover:text-primary">{String(a.title)}</Link><Pill tone={toneFor(String(a.status))}>{String(a.status)}</Pill></li>)}</ul>
        )}
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold">Run a pipeline now</p>
        <ul className="grid gap-2">{active.map((p) => <li key={p.id} className="flex items-center gap-2 rounded-xl border border-slate-200 p-2.5 text-sm"><span className="min-w-0 flex-1"><b className="block truncate">{String(p.name)}</b><span className="text-xs text-slate-500">{String(p.schedule)} · {String(p.review)}</span></span><Button size="sm" icon="Rocket" busy={running === p.id} onClick={() => run(p)}>Run</Button></li>)}</ul>
        <Link href="/admin/ai/autopilot" className="mt-2 inline-flex items-center gap-1 text-sm text-primary hover:underline"><Icon name="Settings2" size={14} />Schedules, budgets and history</Link>
      </div>
    </div>
  );
}
