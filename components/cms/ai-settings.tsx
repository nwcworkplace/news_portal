"use client";

import { useState } from "react";
import { aiText, AiCallError, type AiMeta } from "@/lib/ai/client";
import { AUTO_PUBLISH_ALLOWED, CLAUDE_MODELS, FEATURED_IMAGE_MODES } from "@/lib/ai/config";
import { useCollection } from "@/lib/store/client";
import { MetaLine, useAiSettings } from "./ai-kit";
import { Icon } from "./icons";
import { useAiStatus } from "./shell";
import { Bar, Button, Card, Field, Notice, PageHeader, Pill, Stat, cx, inputCls, toast, usd } from "./ui";

const ENV = `# Server environment variables (Vercel → Project → Settings → Environment Variables)
ADMIN_PASSWORD=choose-a-long-password      # required for live AI and to lock /admin
ADMIN_SESSION_SECRET=another-long-random-string

ANTHROPIC_API_KEY=sk-ant-...               # Claude: writing, translation, SEO, moderation
OPENAI_API_KEY=sk-...                      # ChatGPT text, images, voice and Sora video
ELEVENLABS_API_KEY=...                     # optional, multilingual voices
ELEVENLABS_VOICE_ID=...                    # optional default voice

AI_DAILY_BUDGET_USD=20                     # server-side spending cap per day
# Optional model overrides
OPENAI_TEXT_MODEL=gpt-5
OPENAI_IMAGE_MODEL=gpt-image-1
OPENAI_TTS_MODEL=gpt-4o-mini-tts
OPENAI_VIDEO_MODEL=sora-2`;

export function AiSettingsPage() {
  const status = useAiStatus();
  const [s, setS] = useAiSettings();
  const jobs = useCollection("ai-jobs");
  const [test, setTest] = useState<{ text: string; meta: AiMeta } | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const all = jobs.rows ?? [];
  const day = new Date().toISOString().slice(0, 10);
  const month = day.slice(0, 7);
  const today = all.filter((j) => String(j.createdAt).slice(0, 10) === day);
  const mon = all.filter((j) => String(j.createdAt).slice(0, 7) === month);
  const sum = (x: typeof all) => x.reduce((n, j) => n + Number(j.cost ?? 0), 0);
  const byTask = Object.entries(mon.reduce<Record<string, number>>((m, j) => ((m[String(j.task)] = (m[String(j.task)] ?? 0) + Number(j.cost ?? 0)), m), {})).sort((a, b) => b[1] - a[1]);
  const set = (p: Partial<typeof s>) => setS({ ...s, ...p });
  const prov = status?.providers;

  return (
    <div>
      <PageHeader title="AI settings & keys" icon="Settings2" sub="Connect Claude and ChatGPT, choose models, set budgets and decide what AI may publish on its own. API keys stay on the server and are never shown in the browser." />
      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Mode" value={status?.live && (prov?.anthropic || prov?.openai) ? "Live" : "Demo"} note={status?.reason} icon="Zap" tone={status?.live ? "good" : "warn"} />
        <Stat label="Spend today" value={usd(sum(today))} note={`of ${usd(s.dailyBudget)} budget · ${today.length} requests`} icon="DollarSign" tone="ai" />
        <Stat label="Spend this month" value={usd(sum(mon))} note={`of ${usd(s.monthlyBudget)} budget`} icon="LineChart" />
        <Stat label="Failed or refused today" value={today.filter((j) => j.status !== "Succeeded").length} icon="TriangleAlert" tone={today.some((j) => j.status !== "Succeeded") ? "bad" : "good"} />
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <Card title="Connections">
          <ul className="grid gap-2 text-sm">
            {[["Claude (Anthropic)", prov?.anthropic, "Writing, translation, SEO, fact-check help, moderation"], ["ChatGPT / OpenAI", prov?.openai, "Text, images (gpt-image), voice (TTS) and video (Sora)"], ["ElevenLabs", prov?.elevenlabs, "Natural multilingual voices"]].map(([n, ok, use]) => (
              <li key={String(n)} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2.5">
                <span><b>{String(n)}</b><span className="block text-xs text-slate-500">{String(use)}</span></span>
                <Pill tone={ok ? "good" : "neutral"}>{ok ? "Key set" : "Not connected"}</Pill>
              </li>
            ))}
            <li className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2.5"><span><b>Admin sign-in</b><span className="block text-xs text-slate-500">Live AI only runs for signed-in staff</span></span><Pill tone={status?.authEnabled ? "good" : "warn"}>{status?.authEnabled ? "Password set" : "Not set (demo)"}</Pill></li>
          </ul>
          {!status?.live && <Notice tone="warn"><b>Demo mode.</b> {status?.reason} Until then, every AI feature works with clearly marked demo output and costs nothing.</Notice>}
          <details className="mt-3 rounded-xl border border-slate-200 p-3 text-sm">
            <summary className="cursor-pointer font-semibold">How to connect (2 minutes)</summary>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-slate-600">
              <li>Create keys at console.anthropic.com (Claude) and/or platform.openai.com (ChatGPT, images, voice, Sora).</li>
              <li>Add them as environment variables on your host (below), plus <code>ADMIN_PASSWORD</code>.</li>
              <li>Redeploy, sign in at <code>/admin/login</code>, and press “Test connection”.</li>
            </ol>
            <pre className="mt-3 overflow-x-auto rounded-xl bg-slate-900 p-3 text-xs text-slate-100">{ENV}</pre>
            <Button size="sm" icon="Copy" className="mt-2" onClick={() => { navigator.clipboard?.writeText(ENV); toast("Copied"); }}>Copy</Button>
          </details>
          <div className="mt-4 grid gap-2">
            <Button tone="ai" icon="Sparkles" busy={busy} onClick={async () => {
              setBusy(true); setErr(""); setTest(null);
              try { const r = await aiText("headlines", { language: "bn", text: "ঢাকায় মেট্রোরেলের সময়সূচি রাত ১০টা ৩০ মিনিট পর্যন্ত বাড়ানো হয়েছে।" }, { title: "Connection test" }); setTest({ text: r.output.headlines.map((h) => h.text).join(" · "), meta: r.meta }); }
              catch (e) { setErr(e instanceof AiCallError ? e.message : "Test failed"); }
              setBusy(false);
            }}>Test connection</Button>
            {test && <div className="rounded-xl bg-slate-50 p-3 text-sm"><p className="font-bn">{test.text}</p><div className="mt-2"><MetaLine meta={test.meta} /></div></div>}
            {err && <Notice tone="bad">{err}</Notice>}
          </div>
        </Card>

        <Card title="Models">
          <div className="grid gap-4">
            <Field label="Default writer"><select className={inputCls} value={s.textProvider} onChange={(e) => set({ textProvider: e.target.value as "anthropic" })}><option value="anthropic">Claude (Anthropic)</option><option value="openai">ChatGPT (OpenAI)</option></select></Field>
            <Field label="Claude model for stories, translation and fact-checking"><select className={inputCls} value={s.claudeModel} onChange={(e) => set({ claudeModel: e.target.value })}>{CLAUDE_MODELS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}</select></Field>
            <Field label="Claude model for short tasks (headlines, tags, SEO, social, moderation)" hint="A faster model here lowers cost for high-volume work."><select className={inputCls} value={s.fastModel} onChange={(e) => set({ fastModel: e.target.value })}>{CLAUDE_MODELS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}</select></Field>
            <Field label="ChatGPT model" hint={`Server default: ${status?.models.openaiText ?? "gpt-5"}`}><input className={inputCls} value={s.openaiModel} onChange={(e) => set({ openaiModel: e.target.value })} /></Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Image model (server)"><input className={inputCls} disabled value={status?.models.image ?? "gpt-image-1"} /></Field>
              <Field label="Video model (server)"><input className={inputCls} disabled value={status?.models.video ?? "sora-2"} /></Field>
            </div>
            <Field label="Main picture for AI-written stories" hint="Real photos are free (Unsplash License / Pexels License). Add UNSPLASH_ACCESS_KEY or PEXELS_API_KEY to search millions of photos; without a key the built-in library is used."><select className={inputCls} value={s.featuredImage} onChange={(e) => set({ featuredImage: e.target.value as "photo" })}>{FEATURED_IMAGE_MODES.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}</select></Field>
            <Field label="House image style (AI illustrations)"><input className={inputCls} value={s.imageStyle} onChange={(e) => set({ imageStyle: e.target.value })} /></Field>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Voice service"><select className={inputCls} value={s.voiceProvider} onChange={(e) => set({ voiceProvider: e.target.value as "openai" })}><option value="openai">OpenAI</option><option value="elevenlabs">ElevenLabs</option><option value="browser">Browser (free)</option></select></Field>
              <Field label="Bangla voice ID"><input className={inputCls} value={s.voiceId.bn} onChange={(e) => set({ voiceId: { ...s.voiceId, bn: e.target.value } })} /></Field>
              <Field label="English voice ID"><input className={inputCls} value={s.voiceId.en} onChange={(e) => set({ voiceId: { ...s.voiceId, en: e.target.value } })} /></Field>
            </div>
          </div>
        </Card>

        <Card title="Publishing policy">
          <div className="grid gap-4 text-sm">
            <label className="flex items-start gap-2"><input type="checkbox" className="mt-1 accent-primary" checked={s.requireReview} onChange={(e) => set({ requireReview: e.target.checked })} /><span><b>Editor approval for every AI story</b><span className="block text-xs text-slate-500">Recommended. Data topics below can still auto-publish when chosen in the writer or Autopilot.</span></span></label>
            <div>
              <p className="font-medium">Topics that may publish without an editor</p>
              <div className="mt-2 flex flex-wrap gap-1.5">{AUTO_PUBLISH_ALLOWED.map((t) => <button key={t} type="button" onClick={() => set({ autoPublishTopics: s.autoPublishTopics.includes(t) ? s.autoPublishTopics.filter((x) => x !== t) : [...s.autoPublishTopics, t] })} className={cx("rounded-full border px-3 py-1 text-xs", s.autoPublishTopics.includes(t) ? "border-mint bg-mint-soft text-mint" : "border-slate-200 text-slate-600")}>{s.autoPublishTopics.includes(t) && "✓ "}{t}</button>)}</div>
              <p className="mt-2 text-xs text-slate-500">Never auto-published, whatever is ticked: politics, crime and courts, health, opinion, fact checks, international, and any story the AI flags as sensitive (minors, violence, communal, elections, disasters…).</p>
            </div>
            <label className="flex items-center gap-2"><input type="checkbox" className="accent-primary" checked={s.aiLabel} onChange={(e) => set({ aiLabel: e.target.checked })} />Show the “AI-assisted” label on stories</label>
            <label className="flex items-center gap-2"><input type="checkbox" className="accent-primary" checked={s.noRealPeopleImages} onChange={(e) => set({ noRealPeopleImages: e.target.checked })} />Never generate images of real, identifiable people</label>
            <Field label="Topics AI must not write about (comma-separated)"><input className={inputCls} value={s.bannedTopics.join(", ")} onChange={(e) => set({ bannedTopics: e.target.value.split(",").map((x) => x.trim()).filter(Boolean) })} /></Field>
          </div>
        </Card>

        <Card title="Budgets and spend">
          <div className="grid gap-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Daily budget (USD)"><input type="number" min={0} className={inputCls} value={s.dailyBudget} onChange={(e) => set({ dailyBudget: Number(e.target.value) })} /></Field>
              <Field label="Monthly budget (USD)"><input type="number" min={0} className={inputCls} value={s.monthlyBudget} onChange={(e) => set({ monthlyBudget: Number(e.target.value) })} /></Field>
            </div>
            <div><div className="mb-1 flex justify-between text-xs text-slate-500"><span>Today</span><span>{usd(sum(today))} / {usd(s.dailyBudget)}</span></div><Bar value={sum(today)} max={s.dailyBudget} tone={sum(today) > s.dailyBudget * 0.8 ? "bg-amber-500" : "bg-primary"} /></div>
            <div><div className="mb-1 flex justify-between text-xs text-slate-500"><span>This month</span><span>{usd(sum(mon))} / {usd(s.monthlyBudget)}</span></div><Bar value={sum(mon)} max={s.monthlyBudget} /></div>
            <div>
              <p className="mb-2 text-sm font-medium">Spend by task this month</p>
              <ul className="grid gap-1.5 text-sm">{byTask.map(([t, v]) => <li key={t} className="flex items-center gap-3"><span className="w-36 truncate">{t}</span><Bar value={v} max={byTask[0]?.[1] || 1} tone="bg-violet-500" /><span className="w-16 text-right tabular-nums">{usd(v)}</span></li>)}</ul>
            </div>
            <p className="flex items-center gap-1.5 text-xs text-slate-500"><Icon name="Info" size={13} />Costs are estimates from token counts and list prices; the server also enforces <code>AI_DAILY_BUDGET_USD</code>.</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
