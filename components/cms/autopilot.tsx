"use client";

import { useState } from "react";
import { aiImage, aiText, aiVoice, autoPhoto, AiCallError } from "@/lib/ai/client";
import { shareStory } from "@/lib/social/client";
import { publishDecision, type AiSettings } from "@/lib/ai/config";
import { putFile } from "@/lib/blobstore";
import { getResource, type Rec } from "@/lib/store";
import { data, useCollection } from "@/lib/store/client";
import { RecordForm } from "./crud";
import { saveStory, useAiSettings } from "./ai-kit";
import { Icon } from "./icons";
import { Button, Card, Drawer, Notice, PageHeader, Pill, Stat, fmtDT, toneFor, toast, usd } from "./ui";

// Sample agency wire items for the demo source. Replace with your BSS/UNB/AFP feed connector.
const WIRE = [
  { title: "রাজধানীতে মেট্রোরেলের সময়সূচি বাড়ল", text: "ঢাকা ম্যাস ট্রানজিট কোম্পানি জানিয়েছে, আগামী রোববার থেকে মেট্রোরেল রাত সাড়ে ১০টা পর্যন্ত চলবে। শুক্রবারও সকাল ৯টা থেকে ট্রেন চলবে বলে প্রতিষ্ঠানটির বিজ্ঞপ্তিতে বলা হয়েছে।", source: "বিজ্ঞপ্তি: ঢাকা ম্যাস ট্রানজিট কোম্পানি (নমুনা)" },
  { title: "শীতকালীন সবজির দাম কমেছে", text: "কারওয়ান বাজারে মঙ্গলবার প্রতি কেজি ফুলকপি ৩০ থেকে ৪০ টাকা এবং টমেটো ৬০ টাকায় বিক্রি হয়েছে, যা এক সপ্তাহ আগের চেয়ে ২০ শতাংশ কম। ব্যবসায়ীরা বলছেন, সরবরাহ বেড়েছে।", source: "বাজার প্রতিবেদক (নমুনা)" },
  { title: "উপকূলে আশ্রয়কেন্দ্র প্রস্তুত", text: "পটুয়াখালী জেলা প্রশাসন জানিয়েছে, ঘূর্ণিঝড় সতর্কসংকেতের পর ৭০০টি আশ্রয়কেন্দ্র প্রস্তুত রাখা হয়েছে। স্বেচ্ছাসেবকেরা মাইকিং করছেন।", source: "জেলা প্রশাসন, পটুয়াখালী (নমুনা)" },
];

type Log = (line: string) => void;
type Result = { drafts: number; published: number; held: number; summary: string };
const text = (r: Rec) => [r.title, r.summary, r.body].filter(Boolean).join("\n\n");
const isPub = (a: Rec) => /Published|Updated/.test(String(a.status));

/** Main picture for an AI story: a matching free photo (always, it costs nothing) or an AI illustration when that step is on. */
async function pictureFor(art: { headline: string; standfirst: string; section: string; tags: string[]; photoQuery: string; imagePrompt: string; imageAlt: string }, lang: "bn" | "en", imageStep: boolean, settings: AiSettings) {
  if (settings.featuredImage === "photo") {
    const p = await autoPhoto({ query: art.photoQuery, title: art.headline, section: art.section, tags: art.tags, summary: art.standfirst, lang });
    if (p) return p;
  }
  if (settings.featuredImage === "ai" && imageStep && art.imagePrompt) {
    const img = await aiImage(art.imagePrompt, "1536x1024", `Autopilot image: ${art.headline}`);
    return { imageRef: await putFile(img.dataUrl), imageAlt: art.imageAlt, imageCredit: lang === "bn" ? "এআই দিয়ে তৈরি প্রতীকী ছবি" : "AI-generated illustration" };
  }
  return { imageRef: "", imageAlt: art.imageAlt, imageCredit: "" };
}

async function writeAndFile(brief: string, opts: { lang: "bn" | "en"; section: string; topic?: string; sources: string; image: boolean; settings: AiSettings }, log: Log): Promise<"published" | "held"> {
  const r = await aiText("article", { language: opts.lang, brief, sources: opts.sources, section: opts.section, length: "short" }, { title: `Autopilot: ${brief.slice(0, 50)}` });
  const art = r.output;
  const d = publishDecision({ section: art.section, topic: opts.topic, sensitivity: art.sensitivity, confidence: art.confidence, settings: opts.settings });
  const pic = await pictureFor(art, opts.lang, opts.image, opts.settings);
  await saveStory({ title: art.headline, kicker: art.kicker, summary: art.standfirst, body: art.body, edition: opts.lang, section: art.section, tags: art.tags, district: art.district, seoTitle: art.seoTitle, metaDescription: art.metaDescription, slug: art.slug, ...pic, sources: opts.sources, flags: art.sensitivity, status: d.auto ? "Published" : "Submitted", origin: "ai", via: "Autopilot" });
  log(`${d.auto ? "✓ Published" : "⏸ Sent for review"}: ${art.headline} — ${d.reason}`);
  return d.auto ? "published" : "held";
}

export async function runPipeline(p: Rec, settings: AiSettings, log: Log): Promise<Result> {
  const res: Result = { drafts: 0, published: 0, held: 0, summary: "" };
  const steps = (p.steps as string[]) ?? [];
  const articles = await data.list("articles");
  const count = (o: "published" | "held") => { res.drafts++; if (o === "published") res.published++; else res.held++; };
  switch (p.id) {
    case "pl-wire": {
      const fresh = WIRE.filter((w) => !articles.some((a) => String(a.title).includes(w.title.slice(0, 12))));
      log(`${WIRE.length} wire items, ${WIRE.length - fresh.length} already covered (duplicates skipped).`);
      for (const w of fresh.slice(0, 2)) count(await writeAndFile(`${w.title}. ${w.text}`, { lang: "bn", section: String(p.section || "national"), sources: w.source, image: steps.includes("Featured image"), settings }, log));
      res.summary = `${fresh.length ? Math.min(2, fresh.length) : 0} wire items written`;
      break;
    }
    case "pl-markets": {
      const rates = await data.list("market-rates");
      const brief = `আজকের বাজারদর (${new Date().toLocaleDateString("en-GB")}): ` + rates.map((r) => `${r.item} ${r.value} ${r.unit} (${Number(r.change) >= 0 ? "+" : ""}${r.change}%)`).join("; ") + ". সূত্র: বাংলাদেশ ব্যাংক ও বাজুস (নমুনা)।";
      count(await writeAndFile(brief, { lang: "bn", section: "economy", topic: "Market rates", sources: "Market data feed (Admin → Market rates)", image: false, settings }, log));
      res.summary = "Market story from the data feed";
      break;
    }
    case "pl-weather": {
      count(await writeAndFile("ঢাকায় আজ আংশিক মেঘলা আকাশ, সর্বোচ্চ তাপমাত্রা ২৪ ডিগ্রি সেলসিয়াস। আর্দ্রতা ৬২ শতাংশ। ফজরের ওয়াক্ত ৫টা ০৫ মিনিট, মাগরিব ৫টা ১৪ মিনিট। সূত্র: আবহাওয়া অধিদপ্তর ও ইসলামিক ফাউন্ডেশন (নমুনা)।", { lang: "bn", section: "national", topic: "Weather", sources: "BMD + Islamic Foundation feeds (sample)", image: false, settings }, log));
      res.summary = "Weather and prayer times";
      break;
    }
    case "pl-sports": {
      const done = (await data.list("matches")).filter((m) => m.status === "Finished").slice(0, 1);
      for (const m of done) count(await writeAndFile(`${m.title}: ${m.score}. ${m.competition}.`, { lang: "bn", section: "sports", topic: "Sports results", sources: String(m.source), image: steps.includes("Featured image"), settings }, log));
      res.summary = done.length ? `Report on ${done[0].title}` : "No finished matches";
      break;
    }
    case "pl-translate": {
      const todo = articles.filter((a) => a.edition === "bn" && a.origin && isPub(a) && !articles.some((b) => b.counterpart === a.id)).slice(0, 2);
      for (const a of todo) {
        const t = await aiText("translate", { language: "bn", target: "en", text: text(a) }, { title: `Translate: ${a.title}` });
        await saveStory({ title: t.output.headline, summary: t.output.standfirst, body: t.output.body, edition: "en", section: String(a.section), imageRef: String(a.imageRef ?? ""), status: "Submitted", origin: "ai", via: "Autopilot", counterpart: a.id });
        res.drafts++; res.held++;
        log(`⏸ English version for review: ${t.output.headline}`);
      }
      res.summary = todo.length ? `${todo.length} translations` : "Nothing new to translate (publish a Bangla story first)";
      break;
    }
    case "pl-audio": {
      const todo = articles.filter((a) => isPub(a) && a.origin && !a.audioRef).slice(0, 3);
      for (const a of todo) {
        const v = await aiVoice(text(a), a.edition === "en" ? "en" : "bn", `Audio: ${a.title}`);
        if (v.blob) { await data.update("articles", a.id, { audioRef: await putFile(v.blob) }); res.published++; log(`✓ Audio added: ${a.title}`); }
        else log(`• Demo voice only (no file) for: ${a.title}`);
      }
      res.summary = todo.length ? `${todo.length} stories processed` : "Every newsroom story has audio";
      break;
    }
    case "pl-images": {
      const todo = articles.filter((a) => a.origin && !a.imageRef).slice(0, settings.featuredImage === "photo" ? 10 : 2);
      for (const a of todo) {
        const lang = a.edition === "en" ? "en" : "bn";
        if (settings.featuredImage === "photo") {
          const t = await aiText("tags", { language: lang, text: text(a) }, { title: `Photo keywords: ${a.title}` });
          const p = await autoPhoto({ query: t.output.tags.filter((x) => /^[\x00-\x7F]+$/.test(x)).slice(0, 3).join(" "), title: String(a.title), section: String(a.section), tags: t.output.tags, summary: String(a.summary ?? ""), lang });
          if (!p) continue;
          await data.update("articles", a.id, p);
          log(`✓ Free photo added: ${a.title} (${p.imageCredit})`);
        } else {
          const pr = await aiText("image_prompt", { language: lang, text: text(a), extra: settings.imageStyle }, { title: `Image prompt: ${a.title}` });
          const img = await aiImage(pr.output.prompt, "1536x1024", `Illustration: ${a.title}`);
          await data.update("articles", a.id, { imageRef: await putFile(img.dataUrl), imageAlt: pr.output.alt, imageCredit: lang === "bn" ? "এআই দিয়ে তৈরি প্রতীকী ছবি" : "AI-generated illustration" });
          res.held++;
          log(`✓ Illustration added (editor to confirm): ${a.title}`);
        }
      }
      res.summary = todo.length ? `${todo.length} pictures added` : "Every newsroom story has an image";
      break;
    }
    case "pl-video": {
      const top = articles.filter(isPub).slice(0, 3);
      const s = await aiText("video_script", { language: "bn", text: top.map((a) => `${a.title}. ${a.summary ?? ""}`).join("\n"), length: "medium" }, { title: "Daily video roundup" });
      await data.create("video-projects", { title: s.output.title, article: "Top stories", format: "9:16 (Reels / Shorts)", seconds: s.output.scenes.reduce((n, x) => n + x.seconds, 0), voice: settings.voiceProvider, provider: "Scene render (template)", status: "Ready for review", script: s.output.scenes.map((x, i) => `${i + 1}. ${x.narration}\n   [${x.visual}]`).join("\n"), aiLabel: true });
      res.drafts++; res.held++;
      log(`⏸ Video script ready for review: ${s.output.title} (open Video Studio to render)`);
      res.summary = "Daily roundup script";
      break;
    }
    case "pl-social": {
      // Auto-share runs on publish; this catches published stories that were never shared (e.g. published before an account was connected).
      const todo = articles.filter((a) => isPub(a) && a.origin && !a.socialSharedAt).slice(0, 3);
      for (const a of todo) {
        await data.update("articles", a.id, { socialSharedAt: new Date().toISOString() });
        const made = await shareStory(a, { log });
        res.drafts += made.length;
        log(`✓ ${made.length} photocard post${made.length === 1 ? "" : "s"}: ${a.title}`);
      }
      res.summary = todo.length ? `${todo.length} stories shared` : "Every published story is already on social media";
      break;
    }
    case "pl-newsletter": {
      const top = articles.filter(isPub).slice(0, 5);
      const n = await aiText("newsletter", { language: "bn", text: top.map((a) => String(a.title)).join("\n") }, { title: "Morning newsletter" });
      await data.create("newsletters", { subject: n.output.subject, edition: "Bangla", audience: "Morning (BN)", scheduled: new Date(Date.now() + 86400000).toISOString().slice(0, 10) + "T06:30", status: "Draft", openRate: 0, clickRate: 0, sponsor: "" });
      res.drafts++; res.held++;
      log(`⏸ Newsletter drafted: ${n.output.subject}`);
      res.summary = "Newsletter draft";
      break;
    }
    case "pl-moderation": {
      const pending = (await data.list("comments")).filter((c) => c.status === "Pending").slice(0, 5);
      for (const c of pending) {
        const m = await aiText("moderate", { language: "bn", text: String(c.text) }, { title: `Moderate: ${String(c.text).slice(0, 40)}` });
        const status = m.output.decision === "approve" ? "Approved" : m.output.decision === "reject" ? "Rejected" : "Flagged";
        await data.update("comments", c.id, { status, flags: m.output.categories });
        if (status === "Approved") res.published++; else res.held++;
        log(`${status === "Approved" ? "✓" : "⏸"} ${status}: “${String(c.text).slice(0, 50)}” — ${m.output.reason}`);
      }
      res.summary = pending.length ? `${pending.length} comments checked` : "No pending comments";
      break;
    }
    default: {
      log("Custom pipeline: writing one draft from its source description.");
      count(await writeAndFile(`${p.name}. ${p.source}`, { lang: p.language === "English" ? "en" : "bn", section: String(p.section || "national"), sources: String(p.source), image: steps.includes("Featured image"), settings }, log));
      res.summary = "Custom run";
    }
  }
  return res;
}

export function Autopilot() {
  const [settings] = useAiSettings();
  const { rows, update, create } = useCollection("pipelines");
  const runs = useCollection("pipeline-runs");
  const jobs = useCollection("ai-jobs");
  const [busy, setBusy] = useState("");
  const [log, setLog] = useState<string[]>([]);
  const [edit, setEdit] = useState<Rec | "new" | null>(null);
  const pipelines = rows ?? [];
  const day = new Date().toISOString().slice(0, 10);
  const costToday = (jobs.rows ?? []).filter((j) => String(j.createdAt).slice(0, 10) === day).reduce((n, j) => n + Number(j.cost ?? 0), 0);
  const held = (runs.rows ?? []).reduce((n, r) => n + Number(r.held ?? 0), 0);

  const run = async (p: Rec) => {
    setBusy(p.id);
    const lines: string[] = [];
    const add = (l: string) => { lines.push(l); setLog([...lines]); };
    add(`▶ ${p.name} — started ${new Date().toLocaleTimeString()}`);
    const spentBefore = (await data.list("ai-jobs")).filter((j) => String(j.createdAt).slice(0, 10) === day).reduce((n, j) => n + Number(j.cost ?? 0), 0);
    let status = "Succeeded";
    let r: Result = { drafts: 0, published: 0, held: 0, summary: "" };
    try {
      r = await runPipeline(p, settings, add);
    } catch (e) {
      status = e instanceof AiCallError && e.code === "budget" ? "Blocked by policy" : "Failed";
      add(`✕ ${e instanceof Error ? e.message : "Failed"}`);
    }
    const spentAfter = (await data.list("ai-jobs")).filter((j) => String(j.createdAt).slice(0, 10) === day).reduce((n, j) => n + Number(j.cost ?? 0), 0);
    await data.create("pipeline-runs", { pipeline: p.id, summary: r.summary || lines[lines.length - 1], startedAt: new Date().toISOString().slice(0, 16), drafts: r.drafts, published: r.published, held: r.held, cost: Math.round((spentAfter - spentBefore) * 10000) / 10000, status: status === "Succeeded" && r.held && !r.published ? "Succeeded" : status });
    await update(p.id, { lastRun: new Date().toISOString().slice(0, 16), produced: Number(p.produced ?? 0) + r.drafts });
    add(`■ Done: ${r.drafts} items, ${r.published} published automatically, ${r.held} waiting for an editor.`);
    toast(status === "Succeeded" ? `${p.name}: done` : `${p.name}: ${status}`, status === "Succeeded" ? "good" : "bad");
    setBusy("");
  };

  return (
    <div>
      <PageHeader title="Autopilot" icon="Rocket" sub="Pipelines that create content automatically: wire copy to drafts, data to stories, translations, audio, illustrations, video, social posts, newsletters and comment moderation. Results that are not low-risk always wait for an editor."
        actions={<Button tone="primary" icon="Plus" onClick={() => setEdit("new")}>New pipeline</Button>} />
      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Active pipelines" value={pipelines.filter((p) => p.status === "Active").length} note={`${pipelines.length} in total`} icon="Rocket" />
        <Stat label="Items produced today" value={pipelines.reduce((n, p) => n + Number(p.produced ?? 0), 0)} icon="Newspaper" tone="good" />
        <Stat label="Waiting for an editor" value={held} note="across all runs" icon="Columns3" tone="warn" />
        <Stat label="AI spend today" value={usd(costToday)} note={`budget ${usd(settings.dailyBudget)}`} icon="DollarSign" tone="ai" />
      </div>
      <div className="grid gap-5 2xl:grid-cols-[1fr_26rem]">
        <div className="grid content-start gap-3 lg:grid-cols-2">
          {pipelines.map((p) => (
            <Card key={p.id}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">{String(p.name)}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{String(p.trigger)} · {String(p.schedule)} · {String(p.source)}</p>
                </div>
                <Pill tone={toneFor(String(p.status))}>{String(p.status)}</Pill>
              </div>
              <div className="mt-3 flex flex-wrap gap-1">{((p.steps as string[]) ?? []).map((s) => <Pill key={s} tone={s === "Publish" ? "good" : "neutral"}>{s}</Pill>)}</div>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <Pill tone={String(p.review).startsWith("Auto") ? "good" : "info"}><Icon name={String(p.review).startsWith("Auto") ? "Zap" : "ShieldCheck"} size={12} />{String(p.review)}</Pill>
                <span>Budget {usd(Number(p.budget ?? 0))}/day · max {String(p.dailyCap)}/day</span>
                <span>Last run {fmtDT(p.lastRun)}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" tone="ai" icon="Play" busy={busy === p.id} disabled={!!busy || p.status !== "Active"} onClick={() => run(p)}>Run now</Button>
                <Button size="sm" onClick={() => update(p.id, { status: p.status === "Active" ? "Paused" : "Active" })}>{p.status === "Active" ? "Pause" : "Activate"}</Button>
                <Button size="sm" tone="ghost" icon="PenLine" onClick={() => setEdit(p)}>Edit</Button>
              </div>
            </Card>
          ))}
        </div>
        <div className="grid content-start gap-5">
          <Card title="Run log">
            {log.length ? <pre className="max-h-96 overflow-y-auto whitespace-pre-wrap rounded-xl bg-slate-900 p-3 font-mono text-xs leading-relaxed text-slate-100">{log.join("\n")}</pre> : <p className="text-sm text-slate-500">Press “Run now” on a pipeline to see it work. In production the same pipelines run on a schedule (Vercel Cron or a queue worker) using the server-side AI gateway.</p>}
          </Card>
          <Card title="Recent runs">
            <ul className="grid gap-2 text-sm">
              {(runs.rows ?? []).slice(0, 8).map((r) => (
                <li key={r.id} className="rounded-xl bg-slate-50 px-3 py-2">
                  <div className="flex items-center justify-between gap-2"><span className="truncate font-medium">{pipelines.find((p) => p.id === r.pipeline)?.name as string ?? String(r.pipeline)}</span><Pill tone={toneFor(String(r.status))}>{String(r.status)}</Pill></div>
                  <p className="text-xs text-slate-500">{String(r.summary)} · {fmtDT(r.startedAt)} · {usd(Number(r.cost ?? 0))}</p>
                </li>
              ))}
            </ul>
          </Card>
          <Notice tone="info">Safety rules: politics, crime, health, opinion and anything with a sensitivity flag never auto-publish. Auto-publish is limited to the topics in AI settings, and every AI story is labelled “AI-assisted” on the site.</Notice>
        </div>
      </div>
      <Drawer open={!!edit} onClose={() => setEdit(null)} title={edit === "new" ? "New pipeline" : "Edit pipeline"}>
        {edit && <RecordForm r={getResource("pipelines")!} initial={edit === "new" ? undefined : edit} onCancel={() => setEdit(null)} onSave={async (v) => { if (edit === "new") await create({ ...v, status: v.status || "Draft", produced: 0 }); else await update(edit.id, v); setEdit(null); toast("Pipeline saved"); }} />}
      </Drawer>
    </div>
  );
}
