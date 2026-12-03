"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { aiImage, aiText, aiVoice, autoPhoto, AiCallError, type AiMeta } from "@/lib/ai/client";
import { AUTO_PUBLISH_ALLOWED, FEATURED_IMAGE_MODES, SECTIONS, publishDecision } from "@/lib/ai/config";
import type { TaskOutput } from "@/lib/ai/tasks";
import { putFile } from "@/lib/blobstore";
import { can, getResource } from "@/lib/store";
import { useSession } from "@/lib/store/session";
import { MetaLine, StoredImage, handoff, saveStory, useAiSettings } from "./ai-kit";
import { Icon } from "./icons";
import { PhotoPicker } from "./photo-picker";
import { Button, Card, Field, Notice, PageHeader, Pill, Tabs, cx, inputCls, toast } from "./ui";
import { contextLines, GenerateWithAi, specOf } from "./ai-field";

type Article = TaskOutput<"article">;
const EXAMPLE = {
  bn: "পটুয়াখালী ও বরগুনায় ঘূর্ণিঝড় সতর্কসংকেত দেখানোর পর ১,২০০টি আশ্রয়কেন্দ্র প্রস্তুত রাখা হয়েছে বলে জেলা প্রশাসন জানিয়েছে। স্বেচ্ছাসেবকেরা মাইকিং করছেন। মাছ ধরার নৌকাকে উপকূলে ফিরতে বলা হয়েছে।",
  en: "The district administration says 1,200 cyclone shelters are ready in Patuakhali and Barguna after warning signal 7 was raised. Volunteers are making loudspeaker announcements and fishing boats have been told to return to shore.",
};

export function AiWriter() {
  const router = useRouter();
  const session = useSession();
  const [settings] = useAiSettings();
  const [mode, setMode] = useState("brief");
  const [brief, setBrief] = useState("");
  const [sources, setSources] = useState("");
  const [lang, setLang] = useState<"bn" | "en">("bn");
  const [both, setBoth] = useState(false);
  const [section, setSection] = useState("national");
  const [length, setLength] = useState<"short" | "medium" | "long">("medium");
  const [topic, setTopic] = useState("");
  const [provider, setProvider] = useState<"anthropic" | "openai">(settings.textProvider);
  const [imageMode, setImageMode] = useState(settings.featuredImage);
  const [picker, setPicker] = useState(false);
  const [withAudio, setWithAudio] = useState(false);
  const [busy, setBusy] = useState<string>("");
  const [err, setErr] = useState("");
  const [art, setArt] = useState<Article | null>(null);
  const [meta, setMeta] = useState<AiMeta | null>(null);
  const [pic, setPic] = useState({ imageRef: "", imageAlt: "", imageCredit: "" });
  const imageRef = pic.imageRef;
  const [audioRef, setAudioRef] = useState("");
  /** "Generate with AI" for one part of the written story: works from the brief, the sources and the rest of the story. */
  const aiField = (key: string, label: string, value: string, onResult: (v: string) => void) => art && (
    <GenerateWithAi spec={specOf(key, { label, lang })} context={() => contextLines([["Brief", brief], ["Sources", sources], ["Headline", art.headline], ["Standfirst", art.standfirst], ["Body", art.body.join("\n\n")]])} value={value} onResult={onResult} />
  );
  const [checks, setChecks] = useState<Record<number, boolean>>({});
  const [check, setCheck] = useState<TaskOutput<"factcheck"> | null>(null);
  const r = getResource("articles")!;
  const canPublish = can(session.role, "publish", r);

  const generate = async () => {
    setErr("");
    setArt(null);
    setCheck(null);
    setPic({ imageRef: "", imageAlt: "", imageCredit: "" });
    setAudioRef("");
    setChecks({});
    const text = brief.trim();
    if (text.length < 20) return setErr("Write a brief or paste the source text (at least a sentence or two).");
    try {
      setBusy("Writing the story…");
      const res = await aiText("article", { language: lang, brief: mode === "brief" ? text : "", text: mode === "source" ? text : "", sources, section, length }, { provider, title: `Article: ${text.slice(0, 60)}` });
      setArt(res.output);
      setMeta(res.meta);
      setSection(res.output.section);
      if (imageMode === "photo") {
        setBusy("Finding a matching free photo…");
        const p = await autoPhoto({ query: res.output.photoQuery, title: res.output.headline, section: res.output.section, tags: res.output.tags, summary: res.output.standfirst, lang });
        if (p) setPic(p);
      } else if (imageMode === "ai" && res.output.imagePrompt) {
        setBusy("Creating the featured illustration…");
        const img = await aiImage(res.output.imagePrompt, "1536x1024", `Featured image: ${res.output.headline}`);
        setPic({ imageRef: await putFile(img.dataUrl), imageAlt: res.output.imageAlt, imageCredit: lang === "bn" ? "এআই দিয়ে তৈরি প্রতীকী ছবি" : "AI-generated illustration" });
      }
      if (withAudio) {
        setBusy("Recording the audio version…");
        const v = await aiVoice([res.output.headline, ...res.output.body].join(". "), lang, `Audio: ${res.output.headline}`);
        if (v.blob) setAudioRef(await putFile(v.blob));
      }
    } catch (e) {
      setErr(e instanceof AiCallError ? e.message : "Something went wrong. Try again.");
    } finally {
      setBusy("");
    }
  };

  const decision = art ? publishDecision({ section: art.section, topic: topic || undefined, sensitivity: art.sensitivity, confidence: art.confidence, settings }) : null;
  const allChecked = art ? art.claimsToVerify.every((_, i) => checks[i]) : false;

  const save = async (status: string) => {
    if (!art) return;
    setBusy("Saving…");
    try {
      const rec = await saveStory({
        title: art.headline, kicker: art.kicker, summary: art.standfirst, body: art.body, edition: lang, section: art.section, tags: art.tags, district: art.district,
        seoTitle: art.seoTitle, metaDescription: art.metaDescription, slug: art.slug, ...pic, imageAlt: pic.imageAlt || art.imageAlt, audioRef, sources, flags: art.sensitivity, status, origin: "ai",
      });
      if (both) {
        setBusy("Translating for the other edition…");
        const target = lang === "bn" ? "en" : "bn";
        const t = await aiText("translate", { language: lang, target, text: [art.headline, art.standfirst, ...art.body].join("\n\n") }, { provider, title: `Translate: ${art.headline}` });
        await saveStory({ title: t.output.headline, summary: t.output.standfirst, body: t.output.body, edition: target, section: art.section, tags: art.tags, imageRef, imageCredit: pic.imageCredit, sources, flags: art.sensitivity, status: status === "Published" ? "Submitted" : status, origin: "ai", counterpart: rec.id });
      }
      toast(status === "Published" ? "Published" : status === "Submitted" ? "Sent to the approval queue" : "Saved as draft");
      router.push(`/admin/stories/${rec.id}`);
    } catch (e) {
      setErr(e instanceof AiCallError ? e.message : "Could not save.");
    } finally {
      setBusy("");
    }
  };

  return (
    <div>
      <PageHeader title="AI Writer" icon="Wand2" sub="Turn a brief, wire copy or a press release into a complete story package. Every AI story goes through the publishing policy before it can go live." actions={<Link href="/admin/ai/settings" className="text-sm text-primary-ink hover:underline">AI settings</Link>} />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,26rem)_1fr]">
        <Card title="What should we write?">
          <div className="grid gap-4">
            <Tabs value={mode} onChange={setMode} tabs={[{ id: "brief", label: "From a brief" }, { id: "source", label: "From source text" }]} />
            <Field label={mode === "brief" ? "Brief: who, what, where, when, and what you know" : "Paste the wire copy, press release or notes"} hint={<button type="button" className="text-primary-ink hover:underline" onClick={() => setBrief(EXAMPLE[lang])}>Fill with an example</button>}>
              <textarea rows={7} className={inputCls} value={brief} onChange={(e) => setBrief(e.target.value)} />
            </Field>
            <Field label="Sources (links or names, one per line)" hint="The AI may only use facts from the brief and these sources."><textarea rows={2} className={inputCls} value={sources} onChange={(e) => setSources(e.target.value)} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Language"><select className={inputCls} value={lang} onChange={(e) => setLang(e.target.value as "bn" | "en")}><option value="bn">বাংলা</option><option value="en">English</option></select></Field>
              <Field label="Section"><select className={inputCls} value={section} onChange={(e) => setSection(e.target.value)}>{SECTIONS.map((s) => <option key={s}>{s}</option>)}</select></Field>
              <Field label="Length"><select className={inputCls} value={length} onChange={(e) => setLength(e.target.value as "short")}><option value="short">Short (~200 words)</option><option value="medium">Medium (~400)</option><option value="long">Long (~700)</option></select></Field>
              <Field label="Writer"><select className={inputCls} value={provider} onChange={(e) => setProvider(e.target.value as "anthropic")}><option value="anthropic">Claude</option><option value="openai">ChatGPT</option></select></Field>
            </div>
            <Field label="Main picture"><select className={inputCls} value={imageMode} onChange={(e) => setImageMode(e.target.value as "photo")}>{FEATURED_IMAGE_MODES.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}</select></Field>
            <Field label="Low-risk data topic (for auto-publish)" hint="Only these topics may publish without an editor, and only if the story has no sensitivity flags."><select className={inputCls} value={topic} onChange={(e) => setTopic(e.target.value)}><option value="">None (normal news)</option>{AUTO_PUBLISH_ALLOWED.map((t) => <option key={t}>{t}</option>)}</select></Field>
            <div className="grid gap-2 text-sm">
              <label className="flex items-center gap-2"><input type="checkbox" className="accent-primary" checked={withAudio} onChange={(e) => setWithAudio(e.target.checked)} />Record an audio version</label>
              <label className="flex items-center gap-2"><input type="checkbox" className="accent-primary" checked={both} onChange={(e) => setBoth(e.target.checked)} />Also translate for the {lang === "bn" ? "English" : "Bangla"} edition when saving</label>
            </div>
            <Button tone="ai" icon="Sparkles" busy={!!busy} onClick={generate}>{busy || "Write the story"}</Button>
            {err && <Notice tone="bad">{err}</Notice>}
          </div>
        </Card>

        <div className="grid content-start gap-5">
          {!art && !busy && (
            <Card>
              <div className="grid place-items-center py-10 text-center">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-violet-50 text-violet-600"><Icon name="Wand2" size={26} /></span>
                <p className="mt-3 font-semibold">Your story package appears here</p>
                <p className="mt-1 max-w-md text-sm text-slate-500">Headline options, standfirst, body, SEO, tags, an illustration, social and push copy, plus the claims an editor must check before publishing.</p>
              </div>
            </Card>
          )}
          {busy && !art && <Card><p className="flex items-center gap-2 text-sm text-slate-600"><Icon name="Loader2" size={16} className="animate-spin" />{busy}</p></Card>}
          {art && (
            <>
              <Card title="Story" action={<MetaLine meta={meta} />}>
                <div className="grid gap-4">
                  <Field label="Headline" action={aiField("headline", "Headline", art.headline, (v) => setArt({ ...art, headline: v }))}><input className={cx(inputCls, "text-lg font-semibold")} value={art.headline} onChange={(e) => setArt({ ...art, headline: e.target.value })} /></Field>
                  <div className="flex flex-wrap gap-2">{art.alternativeHeadlines.map((h) => <button key={h} type="button" onClick={() => setArt({ ...art, headline: h, alternativeHeadlines: [art.headline, ...art.alternativeHeadlines.filter((x) => x !== h)] })} className="rounded-full border border-slate-200 px-3 py-1 text-left text-xs hover:border-primary hover:bg-primary-soft">{h}</button>)}</div>
                  <div className="grid gap-3 sm:grid-cols-[10rem_1fr]">
                    <Field label="Kicker" action={aiField("kicker", "Kicker", art.kicker, (v) => setArt({ ...art, kicker: v }))}><input className={inputCls} value={art.kicker} onChange={(e) => setArt({ ...art, kicker: e.target.value })} /></Field>
                    <Field label="Standfirst" action={aiField("summary", "Standfirst", art.standfirst, (v) => setArt({ ...art, standfirst: v }))}><input className={inputCls} value={art.standfirst} onChange={(e) => setArt({ ...art, standfirst: e.target.value })} /></Field>
                  </div>
                  {imageRef && <figure><StoredImage refId={imageRef} alt={pic.imageAlt || art.imageAlt} className="aspect-[3/2] w-full" /><figcaption className="mt-1 text-xs text-slate-500">{pic.imageAlt || art.imageAlt}{pic.imageCredit ? ` · ${pic.imageCredit}` : ""}</figcaption></figure>}
                  <div className="flex flex-wrap gap-2"><Button size="sm" icon="Images" onClick={() => setPicker(true)}>{imageRef ? "Change photo" : "Choose a free photo"}</Button>{imageRef && <Button size="sm" tone="ghost" icon="Trash2" onClick={() => setPic({ imageRef: "", imageAlt: "", imageCredit: "" })}>Remove</Button>}</div>
                  <PhotoPicker open={picker} onClose={() => setPicker(false)} lang={lang} query={art.photoQuery} onPick={setPic} />
                  <Field label="Body" action={aiField("body", "Body", art.body.join("\n\n"), (v) => setArt({ ...art, body: v.split(/\n{2,}/).map((x) => x.trim()).filter(Boolean) }))}><textarea rows={12} className={cx(inputCls, lang === "bn" ? "font-bn text-[0.98rem] leading-7" : "leading-7")} value={art.body.join("\n\n")} onChange={(e) => setArt({ ...art, body: e.target.value.split(/\n{2,}/) })} /></Field>
                  <div className="flex flex-wrap gap-1.5">{art.tags.map((t) => <Pill key={t}>#{t}</Pill>)}<Pill tone="info">{art.section}</Pill>{art.district && <Pill>{art.district}</Pill>}</div>
                </div>
              </Card>
              <div className="grid gap-5 lg:grid-cols-2">
                <Card title="Check before publishing">
                  <div className="grid gap-3 text-sm">
                    <p className="flex items-center gap-2">AI confidence: <Pill tone={art.confidence === "high" ? "good" : art.confidence === "medium" ? "warn" : "bad"}>{art.confidence}</Pill></p>
                    {art.sensitivity.length > 0 && <Notice tone="bad">Sensitive: {art.sensitivity.join(", ")}. An editor must approve this story.</Notice>}
                    <p className="font-medium">Claims to verify</p>
                    {art.claimsToVerify.length ? art.claimsToVerify.map((c, i) => <label key={i} className="flex items-start gap-2"><input type="checkbox" className="mt-0.5 accent-primary" checked={!!checks[i]} onChange={(e) => setChecks({ ...checks, [i]: e.target.checked })} /><span>{c}</span></label>) : <p className="text-slate-500">None listed.</p>}
                    <Button size="sm" icon="BadgeCheck" busy={busy === "Fact-checking…"} onClick={async () => { setBusy("Fact-checking…"); try { const f = await aiText("factcheck", { language: lang, text: art.body.join("\n"), sources }, { provider }); setCheck(f.output); } catch (e) { setErr(e instanceof Error ? e.message : "Failed"); } setBusy(""); }}>Run the AI fact-check assistant</Button>
                    {check && (
                      <div className="rounded-xl bg-slate-50 p-3 text-xs">
                        <p className="font-semibold">{check.overall}</p>
                        <ul className="mt-2 grid gap-1">{check.claims.map((c, i) => <li key={i}><Pill tone={c.risk === "high" ? "bad" : c.risk === "medium" ? "warn" : "good"}>{c.risk}</Pill> {c.claim} — <i>{c.howToVerify}</i></li>)}</ul>
                        {check.legalRisks.length > 0 && <p className="mt-2 text-red-700">Legal: {check.legalRisks.join(" · ")}</p>}
                      </div>
                    )}
                  </div>
                </Card>
                <Card title="SEO, social and alerts">
                  <dl className="grid gap-2 text-sm">
                    <div><dt className="text-xs text-slate-500">SEO title</dt><dd>{art.seoTitle}</dd></div>
                    <div><dt className="text-xs text-slate-500">Meta description</dt><dd>{art.metaDescription}</dd></div>
                    <div><dt className="text-xs text-slate-500">URL</dt><dd className="font-mono text-xs">/{art.section}/…/{art.slug}</dd></div>
                    <div><dt className="text-xs text-slate-500">Social post</dt><dd>{art.socialPost}</dd></div>
                    <div><dt className="text-xs text-slate-500">Push alert</dt><dd>{art.pushAlert}</dd></div>
                    <div><dt className="text-xs text-slate-500">Illustration prompt</dt><dd className="text-xs text-slate-600">{art.imagePrompt}</dd></div>
                  </dl>
                </Card>
              </div>
              <Card title="Publish">
                <div className="grid gap-3">
                  {decision && <Notice tone={decision.auto ? "good" : "warn"}>{decision.auto ? "Allowed to auto-publish: " : "Needs an editor: "}{decision.reason}</Notice>}
                  {settings.aiLabel && <p className="text-xs text-slate-500">The story will carry the “AI-assisted” label on the website.</p>}
                  <div className="flex flex-wrap gap-2">
                    <Button icon="Save" busy={busy === "Saving…"} onClick={() => save("Draft")}>Save draft</Button>
                    <Button tone="primary" icon="Send" onClick={() => save("Submitted")}>Send for approval</Button>
                    {decision?.auto && canPublish && <Button tone="success" icon="Rocket" disabled={!allChecked} onClick={() => save("Published")}>{allChecked ? "Publish now" : "Tick all checks to publish"}</Button>}
                    <Button tone="ghost" icon="Clapperboard" onClick={() => { handoff("video", { title: art.headline, text: [art.headline, ...art.body].join("\n"), lang }); router.push("/admin/ai/video"); }}>Make a video</Button>
                  </div>
                </div>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
