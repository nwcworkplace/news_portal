"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { aiImage, aiText, aiVideoClip, aiVoice, speakDemo, videoStatus, AiCallError, type AiMeta } from "@/lib/ai/client";
import type { TaskOutput } from "@/lib/ai/tasks";
import { getBlob, putFile, useFileUrl } from "@/lib/blobstore";
import type { Rec } from "@/lib/store";
import { data, useCollection } from "@/lib/store/client";
import { MetaLine, StoredAudio, StoredImage, StoredVideo, takeHandoff, useAiSettings } from "./ai-kit";
import { Icon } from "./icons";
import { PhotoPicker } from "./photo-picker";
import { Button, Card, Empty, Field, Notice, PageHeader, Pill, cx, inputCls, toast } from "./ui";
import { contextLines, GenerateWithAi, specOf } from "./ai-field";

type Size = "1536x1024" | "1024x1024" | "1024x1536";
const STYLES = ["Editorial illustration, flat colours, clean shapes", "Infographic style, simple icons and charts", "Watercolour illustration, soft colours", "Flat vector map style", "Isometric 3D illustration", "Paper-cut collage"];

function StoryPicker({ value, onChange, label = "Use a story" }: { value: string; onChange: (r: Rec | null) => void; label?: string }) {
  const { rows } = useCollection("articles");
  const list = (rows ?? []).slice().sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt))).slice(0, 60);
  return (
    <Field label={label}>
      <select className={inputCls} value={value} onChange={(e) => onChange(list.find((x) => x.id === e.target.value) ?? null)}>
        <option value="">— Choose a story —</option>
        {list.map((r) => <option key={r.id} value={r.id}>{String(r.title).slice(0, 80)}</option>)}
      </select>
    </Field>
  );
}

/**
 * When a Studio is opened from a post (…?post=ID) it picks that post, so whatever you
 * correct here goes straight back into it. Calls `onPick` once with the post.
 */
function usePostParam(onPick: (r: Rec) => void) {
  const id = useSearchParams().get("post");
  const { rows } = useCollection("articles");
  const done = useRef("");
  useEffect(() => {
    if (!id || !rows || done.current === id) return;
    const r = rows.find((x) => x.id === id);
    if (r) {
      done.current = id;
      onPick(r);
    }
  }, [id, rows]); // eslint-disable-line react-hooks/exhaustive-deps
  return id;
}

/** Shows which post you are correcting, what it has now, and a way back. */
function PostBar({ id, kind }: { id: string | null; kind: "image" | "audio" | "video" }) {
  const { rows } = useCollection("articles");
  const post = id ? (rows ?? []).find((x) => x.id === id) : undefined;
  if (!id) return null;
  if (!post) return rows ? <div className="mb-4"><Notice tone="warn">The post for this link was not found. <Link href="/admin/posts" className="underline">Post list</Link></Notice></div> : null;
  const current = kind === "image" ? post.imageRef : kind === "audio" ? post.audioRef : post.videoUrl || post.videoRef;
  return (
    <div className="mb-5 flex flex-wrap items-center gap-4 rounded-2xl border border-primary/30 bg-primary-soft/40 p-4">
      <div className="min-w-[14rem] flex-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary-ink">Correcting for the post</p>
        <p className="font-semibold">{String(post.title)}</p>
        <p className="text-xs text-slate-600">{String(post.status)} · what you choose with “Use in the post” is saved to it straight away.</p>
      </div>
      <div className="w-44 shrink-0">
        <p className="mb-1 text-xs text-slate-500">Now in the post</p>
        {!current ? <p className="rounded-lg bg-white p-2 text-xs text-slate-500 ring-1 ring-slate-200">Nothing yet</p> : kind === "image" ? <StoredImage refId={String(current)} alt="" className="aspect-[3/2] w-full" /> : kind === "audio" ? <StoredAudio refId={String(current)} /> : <StoredVideo refId={String(current)} />}
      </div>
      <Link href={`/admin/stories/${post.id}`} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-sm font-medium text-white hover:bg-primary-ink"><Icon name="ChevronLeft" size={15} />Back to the post</Link>
    </div>
  );
}

const storyText = (r: Rec) => [r.title, r.summary, r.body].filter(Boolean).join("\n\n");

/* ================= Image Studio ================= */

export function ImageStudio() {
  const [settings] = useAiSettings();
  const postId = usePostParam((r) => { setStory(r); setPrompt(`Editorial illustration for: ${String(r.title)}`); setAlt(String(r.imageAlt ?? "")); });
  const media = useCollection("media");
  const [story, setStory] = useState<Rec | null>(null);
  const [prompt, setPrompt] = useState("");
  const [alt, setAlt] = useState("");
  const [style, setStyle] = useState(STYLES[0]);
  const [size, setSize] = useState<Size>("1536x1024");
  const [count, setCount] = useState(2);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [results, setResults] = useState<{ ref: string; meta: AiMeta }[]>([]);
  const recent = (media.rows ?? []).filter((m) => m.kind === "AI image").slice(0, 12);
  const [picker, setPicker] = useState(false);

  return (
    <div>
      <PageHeader
        title="Image Studio"
        icon="ImagePlus"
        sub="Create featured images and illustrations with AI, or find real free photos. AI images are labelled as illustrations and never show real, identifiable people or pretend to be news photos."
        actions={<Button tone="primary" icon="Images" onClick={() => setPicker(true)}>Free photos</Button>}
      />
      <PostBar id={postId} kind="image" />
      {postId && story && (
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"><Icon name="Upload" size={15} />Upload my own picture for this post<input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { await data.update("articles", story.id, { imageRef: await putFile(f), imageCredit: "" }); toast("Saved to the post"); } }} /></label>
          <Button icon="Images" onClick={() => setPicker(true)}>Choose a free photo</Button>
        </div>
      )}
      <PhotoPicker
        open={picker}
        onClose={() => setPicker(false)}
        query={story ? String(story.title ?? "") : ""}
        onPick={async (p) => {
          await media.create({ title: p.imageAlt.slice(0, 80), kind: "Photo", credit: p.imageCredit, ai: false, ref: p.imageRef, licence: "Stock", alt: p.imageAlt, exifStripped: true, visibility: "Public", url: p.imageRef.startsWith("http") ? p.imageRef : "" });
          if (story) await data.update("articles", story.id, p);
          toast(story ? "Photo saved to the media library and set on the story" : "Photo saved to the media library");
        }}
      />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,24rem)_1fr]">
        <Card title="Describe the image">
          <div className="grid gap-4">
            <StoryPicker value={story?.id ?? ""} onChange={setStory} label="Start from a story (optional)" />
            <Field label="Prompt" action={<GenerateWithAi spec={{ label: "Image prompt", guide: "an image prompt.", lang: story ? (story.edition === "en" ? "en" : "bn") : undefined }} context={() => contextLines([["Story", story ? storyText(story) : ""], ["Current prompt", prompt]])} value={{ prompt, alt }} generate={async (ctx, l) => { const r = await aiText("image_prompt", { language: l, text: ctx, extra: style }); return { prompt: r.output.prompt, alt: r.output.alt }; }} onResult={(v) => { setPrompt(v.prompt); setAlt(v.alt); }} />}><textarea rows={5} className={inputCls} value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="e.g. Cyclone shelters along the coast at dusk, families walking with belongings, symbolic illustration" /></Field>
            <Field label="Alt text (for screen readers)" action={<GenerateWithAi spec={specOf("alt", { lang: story ? (story.edition === "en" ? "en" : "bn") : undefined })} context={() => contextLines([["Image prompt", prompt], ["Story headline", story?.title]])} value={alt} onResult={setAlt} />}><input className={inputCls} value={alt} onChange={(e) => setAlt(e.target.value)} /></Field>
            <Field label="Style"><select className={inputCls} value={style} onChange={(e) => setStyle(e.target.value)}>{STYLES.map((s) => <option key={s}>{s}</option>)}</select></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Shape"><select className={inputCls} value={size} onChange={(e) => setSize(e.target.value as Size)}><option value="1536x1024">Landscape (featured)</option><option value="1024x1024">Square (social)</option><option value="1024x1536">Portrait (stories)</option></select></Field>
              <Field label="Variants"><select className={inputCls} value={count} onChange={(e) => setCount(Number(e.target.value))}>{[1, 2, 3].map((n) => <option key={n}>{n}</option>)}</select></Field>
            </div>
            <Button tone="ai" icon="Sparkles" busy={busy === "gen"} disabled={!prompt.trim()} onClick={async () => {
              setBusy("gen"); setErr(""); setResults([]);
              try {
                for (let i = 0; i < count; i++) {
                  const r = await aiImage(`${prompt}\nStyle: ${style}.`, size, `Image: ${prompt.slice(0, 50)}`);
                  const ref = await putFile(r.dataUrl);
                  setResults((x) => [...x, { ref, meta: r.meta }]);
                }
              } catch (e) { setErr(e instanceof AiCallError ? e.message : "Image generation failed."); }
              setBusy("");
            }}>Generate {count > 1 ? `${count} images` : "image"}</Button>
            {err && <Notice tone="bad">{err}</Notice>}
            <p className="text-xs text-slate-500">House style from AI settings: {settings.imageStyle}.</p>
          </div>
        </Card>
        <div className="grid content-start gap-5">
          <Card title="Results">
            {results.length === 0 ? <Empty icon="ImagePlus" title="No images yet">Write a prompt and generate. In demo mode you get a placeholder illustration.</Empty> : (
              <div className="grid gap-4 md:grid-cols-2">
                {results.map((r, i) => (
                  <div key={r.ref} className="grid gap-2">
                    <StoredImage refId={r.ref} alt={alt || prompt} className={cx("w-full", size === "1024x1536" ? "aspect-[2/3]" : size === "1024x1024" ? "aspect-square" : "aspect-[3/2]")} />
                    <MetaLine meta={r.meta} />
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" icon="Save" onClick={async () => { await data.create("media", { title: alt || prompt.slice(0, 80), kind: "AI image", credit: "AI illustration (True News)", licence: "Own photographer", ai: true, provider: r.meta.provider, prompt, ref: r.ref, alt, exifStripped: true, watermark: false, visibility: "Public", url: "" }); toast("Saved to the media library"); }}>Save to library</Button>
                      {story && <Button size="sm" tone="primary" icon="Check" onClick={async () => { await data.update("articles", story.id, { imageRef: r.ref, imageAlt: alt || String(story.imageAlt ?? ""), imageCredit: story.edition === "en" ? "AI-generated illustration" : "এআই দিয়ে তৈরি প্রতীকী ছবি", aiAssisted: true }); toast("Saved to the post"); }}>Use in the post</Button>}
                      <DownloadRef refId={r.ref} name={`ai-image-${i + 1}.png`} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
          <Card title="Recent AI images in the library">
            {recent.length ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{recent.map((m) => <figure key={m.id}><StoredImage refId={String(m.ref)} alt={String(m.alt ?? m.title)} className="aspect-[3/2] w-full" /><figcaption className="mt-1 line-clamp-1 text-xs text-slate-500">{String(m.title)}</figcaption></figure>)}</div> : <p className="text-sm text-slate-500">Saved AI images appear here and in Media → Media library.</p>}
          </Card>
        </div>
      </div>
    </div>
  );
}

function DownloadRef({ refId, name }: { refId: string; name: string }) {
  const url = useFileUrl(refId);
  if (!url) return null;
  return <a href={url} download={name} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"><Icon name="Download" size={14} />Download</a>;
}

/* ================= Voice Studio ================= */

export function VoiceStudio() {
  const [settings, setSettings] = useAiSettings();
  const postId = usePostParam((r) => { setStory(r); setText(storyText(r)); setLang(r.edition === "en" ? "en" : "bn"); });
  const voices = useCollection("voices");
  const articles = useCollection("articles");
  const [story, setStory] = useState<Rec | null>(null);
  const [text, setText] = useState("");
  const [lang, setLang] = useState<"bn" | "en">("bn");
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [ref, setRef] = useState("");
  const [meta, setMeta] = useState<AiMeta | null>(null);
  const [demo, setDemo] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const stop = useRef<() => void>(() => undefined);
  useEffect(() => () => stop.current(), []);
  const missing = (articles.rows ?? []).filter((a) => /Published|Updated/.test(String(a.status)) && !a.audioRef && a.origin);

  const generate = async (t: string, l: "bn" | "en", title: string) => {
    const v = await aiVoice(t, l, title);
    setMeta(v.meta);
    if (!v.blob) return null;
    return putFile(v.blob);
  };

  return (
    <div>
      <PageHeader title="Voice Studio" icon="Mic" sub="Turn stories into audio for the “Listen” button, bulletins and podcasts. Uses synthetic voices; cloning a real person's voice needs their written consent." />
      <PostBar id={postId} kind="audio" />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,26rem)_1fr]">
        <Card title="Text to speech">
          <div className="grid gap-4">
            <StoryPicker value={story?.id ?? ""} onChange={(r) => { setStory(r); if (r) { setText(storyText(r)); setLang(r.edition === "en" ? "en" : "bn"); } }} />
            <Field label="Text" action={<GenerateWithAi spec={{ label: "Script to read aloud", guide: "the story as a script to read aloud: 120–200 words, short sentences, no headings, lists or links.", lang }} context={() => contextLines([["Story", story ? storyText(story) : ""], ["Current text", text]])} value={text} onResult={setText} />}><textarea rows={8} className={cx(inputCls, "font-bn")} value={text} onChange={(e) => setText(e.target.value)} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Language"><select className={inputCls} value={lang} onChange={(e) => setLang(e.target.value as "bn")}><option value="bn">বাংলা</option><option value="en">English</option></select></Field>
              <Field label="Voice service"><select className={inputCls} value={settings.voiceProvider} onChange={(e) => setSettings({ ...settings, voiceProvider: e.target.value as "openai" })}><option value="openai">OpenAI</option><option value="elevenlabs">ElevenLabs</option><option value="browser">Browser (free, demo)</option></select></Field>
            </div>
            <Field label="Voice" hint="Manage voices in AI Studio → Voices."><select className={inputCls} value={settings.voiceId[lang]} onChange={(e) => setSettings({ ...settings, voiceId: { ...settings.voiceId, [lang]: e.target.value } })}>{(voices.rows ?? []).filter((v) => (settings.voiceProvider === "elevenlabs" ? v.provider === "ElevenLabs" : settings.voiceProvider === "openai" ? v.provider === "OpenAI Voice" : true)).map((v) => <option key={v.id} value={String(v.voiceId)}>{String(v.name)} ({String(v.voiceId)})</option>)}<option value="alloy">alloy</option><option value="verse">verse</option><option value="coral">coral</option></select></Field>
            <Button tone="ai" icon="Mic" busy={busy === "gen"} disabled={!text.trim()} onClick={async () => {
              setBusy("gen"); setErr(""); setRef(""); setDemo(false);
              try { const r = await generate(text, lang, `Audio: ${(story?.title as string) ?? text.slice(0, 40)}`); if (r) setRef(r); else setDemo(true); } catch (e) { setErr(e instanceof AiCallError ? e.message : "Voice generation failed."); }
              setBusy("");
            }}>Generate audio</Button>
            {err && <Notice tone="bad">{err}</Notice>}
          </div>
        </Card>
        <div className="grid content-start gap-5">
          <Card title="Audio" action={<MetaLine meta={meta} />}>
            {ref ? (
              <div className="grid gap-3">
                <StoredAudio refId={ref} />
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" icon="Save" onClick={async () => { await data.create("media", { title: `Audio: ${(story?.title as string) ?? text.slice(0, 60)}`, kind: "AI audio", credit: "AI voice (True News)", licence: "Own photographer", ai: true, provider: meta?.provider ?? "", prompt: text.slice(0, 500), ref, visibility: "Public" }); toast("Saved to the media library"); }}>Save to library</Button>
                  {story && <Button size="sm" tone="primary" icon="Check" onClick={async () => { await data.update("articles", story.id, { audioRef: ref }); toast("Saved to the post: it now has this audio"); }}>Use in the post</Button>}
                  <DownloadRef refId={ref} name="ai-audio.mp3" />
                </div>
              </div>
            ) : demo ? (
              <div className="grid gap-3">
                <Notice tone="warn">Demo mode: no audio file was created. Play it with this browser's voice, or connect OpenAI or ElevenLabs in AI settings.</Notice>
                <Button icon={speaking ? "Square" : "Play"} onClick={() => { if (speaking) { stop.current(); setSpeaking(false); } else { setSpeaking(true); stop.current = speakDemo(text, lang, () => setSpeaking(false)); } }}>{speaking ? "Stop" : "Play with browser voice"}</Button>
              </div>
            ) : <Empty icon="Mic" title="No audio yet">Generate audio from text or a story.</Empty>}
          </Card>
          <Card title="Stories without audio" action={<Button size="sm" busy={busy === "batch"} disabled={!missing.length} onClick={async () => {
            setBusy("batch"); setErr("");
            let done = 0;
            try {
              for (const a of missing.slice(0, 5)) {
                const r = await generate(storyText(a), a.edition === "en" ? "en" : "bn", `Audio: ${a.title}`);
                if (r) { await data.update("articles", a.id, { audioRef: r }); done++; }
              }
              toast(done ? `Created audio for ${done} stories` : "Demo mode: connect a voice service to create files", done ? "good" : "warn");
            } catch (e) { setErr(e instanceof AiCallError ? e.message : "Batch failed."); }
            setBusy("");
          }}>Create audio for up to 5</Button>}>
            {missing.length ? <ul className="grid gap-1 text-sm">{missing.slice(0, 8).map((a) => <li key={a.id} className="truncate">• {String(a.title)}</li>)}</ul> : <p className="text-sm text-slate-500">Every newsroom story already has audio. The Autopilot pipeline “Audio version of every story” does this automatically on publish.</p>}
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ================= Video Studio ================= */

type Script = TaskOutput<"video_script">;
type Scene = Script["scenes"][number] & { imageRef?: string; clipId?: string; clipStatus?: string; clipRef?: string };

export function VideoStudio() {
  const [story, setStory] = useState<Rec | null>(null);
  const postId = usePostParam((r) => { setStory(r); setText(storyText(r)); setTitle(String(r.title)); setLang(r.edition === "en" ? "en" : "bn"); });
  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const [lang, setLang] = useState<"bn" | "en">("bn");
  const [length, setLength] = useState<"short" | "medium">("short");
  const [format, setFormat] = useState<"16:9" | "9:16">("9:16");
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [audioRef, setAudioRef] = useState("");
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [meta, setMeta] = useState<AiMeta | null>(null);
  const [videoRef, setVideoRef] = useState("");
  const [progress, setProgress] = useState(0);
  const [settings] = useAiSettings();

  useEffect(() => {
    const h = takeHandoff<{ title: string; text: string; lang: "bn" | "en" }>("video");
    if (h) { setTitle(h.title); setText(h.text); setLang(h.lang); }
  }, []);

  const run = async (label: string, fn: () => Promise<void>) => {
    setBusy(label); setErr("");
    try { await fn(); } catch (e) { setErr(e instanceof AiCallError ? e.message : e instanceof Error ? e.message : "Failed"); }
    setBusy("");
  };

  const writeScript = () => run("script", async () => {
    const r = await aiText("video_script", { language: lang, text, length }, { title: `Video script: ${title || text.slice(0, 40)}` });
    setMeta(r.meta); setTitle(r.output.title); setScenes(r.output.scenes); setAudioRef(""); setVideoRef("");
  });
  const makeImages = () => run("images", async () => {
    for (let i = 0; i < scenes.length; i++) {
      if (scenes[i].imageRef) continue;
      const img = await aiImage(`${scenes[i].visual}. News video scene.`, format === "9:16" ? "1024x1536" : "1536x1024", `Scene ${i + 1}: ${title}`);
      const ref = await putFile(img.dataUrl);
      setScenes((s) => s.map((x, k) => (k === i ? { ...x, imageRef: ref } : x)));
    }
  });
  const makeVoice = () => run("voice", async () => {
    const v = await aiVoice(scenes.map((s) => s.narration).join(" "), lang, `Narration: ${title}`);
    if (v.blob) setAudioRef(await putFile(v.blob));
    else toast("Demo mode: the preview reads the narration with the browser's voice", "warn");
  });
  const makeClip = (i: number) => run(`clip-${i}`, async () => {
    const job = await aiVideoClip(scenes[i].visual, 8, format === "9:16" ? "720x1280" : "1280x720", `B-roll: ${title} #${i + 1}`);
    if (job.demo) { setScenes((s) => s.map((x, k) => (k === i ? { ...x, clipStatus: "demo (no clip)" } : x))); return; }
    setScenes((s) => s.map((x, k) => (k === i ? { ...x, clipId: job.id, clipStatus: "queued" } : x)));
    for (let t = 0; t < 120; t++) {
      await new Promise((r) => setTimeout(r, 5000));
      const st = await videoStatus(job.id);
      setScenes((s) => s.map((x, k) => (k === i ? { ...x, clipStatus: `${st.status} ${st.progress ?? 0}%` } : x)));
      if (st.status === "completed") {
        const res = await fetch(`/api/ai/video/${encodeURIComponent(job.id)}/content`);
        const ref = await putFile(await res.blob());
        setScenes((s) => s.map((x, k) => (k === i ? { ...x, clipRef: ref, clipStatus: "ready" } : x)));
        return;
      }
      if (st.status === "failed") throw new AiCallError(st.error ?? "Clip generation failed.");
    }
  });

  const saveProject = async (status: string) => {
    await data.create("video-projects", { title, article: story ? `#${story.id}` : "", format: format === "9:16" ? "9:16 (Reels / Shorts)" : "16:9 (YouTube)", seconds: scenes.reduce((n, s) => n + Number(s.seconds || 0), 0), voice: settings.voiceProvider, provider: scenes.some((s) => s.clipRef) ? "OpenAI Sora" : "Scene render (template)", status, script: scenes.map((s, i) => `${i + 1}. ${s.narration}\n   [${s.visual}] ${s.onScreenText}`).join("\n"), youtubeId: "", aiLabel: true });
    if (videoRef) await data.create("media", { title: `Video: ${title}`, kind: "AI video", credit: "AI video (True News)", licence: "Own photographer", ai: true, provider: "Scene render", ref: videoRef, visibility: "Public" });
    toast(status === "Ready for review" ? "Sent for review in AI Studio → AI videos" : "Saved");
  };

  const total = scenes.reduce((n, s) => n + Number(s.seconds || 0), 0);
  return (
    <div>
      <PageHeader title="Video Studio" icon="Clapperboard" sub="Make short news videos with AI: script, scene illustrations, narration and captions, rendered for YouTube, Reels and Shorts. Every video carries an “AI-generated” label." />
      <PostBar id={postId} kind="video" />
      <div className="grid gap-5 2xl:grid-cols-[minmax(0,26rem)_1fr]">
        <div className="grid content-start gap-5">
          <Card title="1 · Source">
            <div className="grid gap-3">
              <StoryPicker value={story?.id ?? ""} onChange={(r) => { setStory(r); if (r) { setText(storyText(r)); setTitle(String(r.title)); setLang(r.edition === "en" ? "en" : "bn"); } }} />
              <Field label="Or paste the story"><textarea rows={5} className={cx(inputCls, "font-bn")} value={text} onChange={(e) => setText(e.target.value)} /></Field>
              <div className="grid grid-cols-3 gap-2">
                <Field label="Language"><select className={inputCls} value={lang} onChange={(e) => setLang(e.target.value as "bn")}><option value="bn">বাংলা</option><option value="en">English</option></select></Field>
                <Field label="Length"><select className={inputCls} value={length} onChange={(e) => setLength(e.target.value as "short")}><option value="short">30–45 s</option><option value="medium">60–90 s</option></select></Field>
                <Field label="Format"><select className={inputCls} value={format} onChange={(e) => setFormat(e.target.value as "9:16")}><option value="9:16">9:16 Reels</option><option value="16:9">16:9 YouTube</option></select></Field>
              </div>
              <Button tone="ai" icon="Sparkles" busy={busy === "script"} disabled={text.trim().length < 20} onClick={writeScript}>Write the video script</Button>
              <MetaLine meta={meta} />
            </div>
          </Card>
          {scenes.length > 0 && (
            <Card title="3 · Visuals and voice">
              <div className="grid gap-2">
                <Button icon="ImagePlus" busy={busy === "images"} onClick={makeImages}>Illustrate every scene</Button>
                <Button icon="Mic" busy={busy === "voice"} onClick={makeVoice}>Record the narration</Button>
                {audioRef && <StoredAudio refId={audioRef} />}
              </div>
            </Card>
          )}
          {err && <Notice tone="bad">{err}</Notice>}
        </div>
        <div className="grid content-start gap-5">
          {scenes.length === 0 ? <Card><Empty icon="Clapperboard" title="No script yet">Choose a story and write the script. You can edit every scene before rendering.</Empty></Card> : (
            <>
              <Card title={`2 · Script — ${scenes.length} scenes, ${total} s`} action={<input aria-label="Video title" className={cx(inputCls, "w-64")} value={title} onChange={(e) => setTitle(e.target.value)} />}>
                <ol className="grid gap-3">
                  {scenes.map((s, i) => (
                    <li key={i} className="grid gap-3 rounded-xl border border-slate-200 p-3 sm:grid-cols-[7rem_1fr]">
                      <StoredImage refId={s.imageRef} alt={s.visual} className={cx("w-full", format === "9:16" ? "aspect-[9/16]" : "aspect-video")} />
                      <div className="grid gap-2">
                        <div className="flex items-center gap-2 text-xs text-slate-500"><Pill>Scene {i + 1}</Pill><input type="number" aria-label="Seconds" className="w-16 rounded-lg border border-slate-200 px-2 py-1" value={s.seconds} onChange={(e) => setScenes((x) => x.map((y, k) => (k === i ? { ...y, seconds: Number(e.target.value) } : y)))} />s {s.clipStatus && <Pill tone="ai">Clip: {s.clipStatus}</Pill>}</div>
                        <textarea rows={2} aria-label="Narration" className={cx(inputCls, "font-bn")} value={s.narration} onChange={(e) => setScenes((x) => x.map((y, k) => (k === i ? { ...y, narration: e.target.value } : y)))} />
                        <input aria-label="Visual" className={cx(inputCls, "text-xs")} value={s.visual} onChange={(e) => setScenes((x) => x.map((y, k) => (k === i ? { ...y, visual: e.target.value, imageRef: undefined } : y)))} />
                        <div className="flex flex-wrap items-center gap-2"><input aria-label="On-screen text" className={cx(inputCls, "flex-1 text-xs")} value={s.onScreenText} onChange={(e) => setScenes((x) => x.map((y, k) => (k === i ? { ...y, onScreenText: e.target.value } : y)))} /><Button size="sm" tone="ghost" icon="Film" busy={busy === `clip-${i}`} onClick={() => makeClip(i)}>AI B-roll (Sora)</Button></div>
                      </div>
                    </li>
                  ))}
                </ol>
              </Card>
              <Card title="4 · Preview and export">
                <VideoPreview scenes={scenes} title={title} lang={lang} format={format} audioRef={audioRef} onRendered={setVideoRef} onProgress={setProgress} />
                {progress > 0 && progress < 100 && <p className="mt-2 text-xs text-slate-500">Rendering… {progress}%</p>}
                {videoRef && <div className="mt-3 flex flex-wrap gap-2"><DownloadRef refId={videoRef} name="true-news-video.webm" /><Notice tone="good">Video rendered. Upload it to YouTube/Facebook or keep it in the media library.</Notice></div>}
                {story && videoRef && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-primary-soft/50 p-3">
                    <Button tone="primary" icon="Check" onClick={async () => { await data.update("articles", story.id, { videoRef, videoUrl: "", ...(audioRef && !story.audioRef ? { audioRef } : {}) }); toast("Saved to the post: the video (with its voice) is attached"); }}>Use in the post</Button>
                    <span className="text-xs text-slate-600">The video already has the narration in it{audioRef && !story.audioRef ? ", and it is also set as the post's audio" : ""}. It is posted to YouTube and social media when the post is published.</span>
                  </div>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button icon="Save" onClick={() => saveProject("Script")}>Save project</Button>
                  <Button tone="primary" icon="Send" onClick={() => saveProject("Ready for review")}>Send for review</Button>
                </div>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function loadImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number, maxLines = 3) {
  const words = text.split(" ");
  let line = "";
  let lines = 0;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > max && line) {
      ctx.fillText(line, x, y + lines * lh);
      line = w;
      if (++lines >= maxLines) return;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, y + lines * lh);
}

/** Plays the video in the browser and can record it to a WebM file (canvas + MediaRecorder). */
function VideoPreview({ scenes, title, lang, format, audioRef, onRendered, onProgress }: { scenes: Scene[]; title: string; lang: "bn" | "en"; format: "16:9" | "9:16"; audioRef: string; onRendered: (ref: string) => void; onProgress: (p: number) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(false);
  const stopRef = useRef(false);
  const W = format === "9:16" ? 540 : 960;
  const H = format === "9:16" ? 960 : 540;

  const draw = (ctx: CanvasRenderingContext2D, img: HTMLImageElement | null, s: Scene, t: number, i: number) => {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, W, H);
    if (img) {
      const z = 1.05 + 0.08 * t; // slow zoom
      const r = Math.max(W / img.width, H / img.height) * z;
      ctx.drawImage(img, (W - img.width * r) / 2, (H - img.height * r) / 2, img.width * r, img.height * r);
    } else {
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, `hsl(${(i * 70) % 360},45%,25%)`);
      g.addColorStop(1, `hsl(${(i * 70 + 50) % 360},55%,45%)`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
    const shade = ctx.createLinearGradient(0, H * 0.45, 0, H);
    shade.addColorStop(0, "rgba(0,0,0,0)");
    shade.addColorStop(1, "rgba(0,0,0,.8)");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#D40000";
    ctx.fillRect(24, 24, 146, 40);
    ctx.fillStyle = "#fff";
    ctx.font = "800 22px Outfit, Arial";
    ctx.fillText("True News.", 34, 51);
    ctx.font = "600 13px Arial";
    ctx.fillStyle = "rgba(255,255,255,.9)";
    ctx.fillText("AI-GENERATED", W - 128, 48);
    ctx.fillStyle = "#fff";
    ctx.font = `700 ${format === "9:16" ? 38 : 34}px ${lang === "bn" ? "'Hind Siliguri'" : "Inter"}, Arial`;
    wrap(ctx, s.onScreenText || title, 32, H * (format === "9:16" ? 0.62 : 0.58), W - 64, format === "9:16" ? 46 : 42, 3);
    ctx.font = `500 ${format === "9:16" ? 22 : 20}px ${lang === "bn" ? "'Hind Siliguri'" : "Inter"}, Arial`;
    ctx.fillStyle = "rgba(255,255,255,.92)";
    wrap(ctx, s.narration, 32, H - (format === "9:16" ? 150 : 110), W - 64, format === "9:16" ? 30 : 26, 3);
    ctx.fillStyle = "#D40000";
    ctx.fillRect(0, H - 6, W * ((i + t) / scenes.length), 6);
  };

  const play = async (record: boolean) => {
    const c = canvas.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    stopRef.current = false;
    setPlaying(true);
    const imgs = await Promise.all(scenes.map(async (s) => {
      const b = s.imageRef ? await getBlob(s.imageRef) : null;
      return b ? loadImage(URL.createObjectURL(b)) : s.imageRef && !s.imageRef.startsWith("idb:") ? loadImage(s.imageRef) : null;
    }));
    let recorder: MediaRecorder | null = null;
    const chunks: Blob[] = [];
    let audioEl: HTMLAudioElement | null = null;
    const audioBlob = audioRef ? await getBlob(audioRef) : null;
    const stream = c.captureStream(30);
    if (audioBlob) {
      audioEl = new Audio(URL.createObjectURL(audioBlob));
      if (record) {
        const ac = new AudioContext();
        const src = ac.createMediaElementSource(audioEl);
        const dest = ac.createMediaStreamDestination();
        src.connect(dest);
        src.connect(ac.destination);
        dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
      }
      audioEl.play().catch(() => undefined);
    }
    if (record && typeof MediaRecorder !== "undefined") {
      recorder = new MediaRecorder(stream, { mimeType: MediaRecorder.isTypeSupported("video/webm;codecs=vp9") ? "video/webm;codecs=vp9" : "video/webm" });
      recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      recorder.start(500);
    }
    const total = scenes.reduce((n, s) => n + Math.max(2, Number(s.seconds) || 4), 0);
    let elapsed = 0;
    for (let i = 0; i < scenes.length && !stopRef.current; i++) {
      const dur = Math.max(2, Number(scenes[i].seconds) || 4) * 1000;
      if (!audioBlob && !record) speakDemo(scenes[i].narration, lang);
      const start = performance.now();
      await new Promise<void>((resolve) => {
        const tick = () => {
          const t = Math.min(1, (performance.now() - start) / dur);
          draw(ctx, imgs[i], scenes[i], t, i);
          onProgress(Math.round(((elapsed + t * dur / 1000) / total) * 100));
          if (t >= 1 || stopRef.current) resolve();
          else requestAnimationFrame(tick);
        };
        tick();
      });
      elapsed += dur / 1000;
    }
    audioEl?.pause();
    window.speechSynthesis?.cancel();
    setPlaying(false);
    onProgress(100);
    if (recorder) {
      await new Promise<void>((resolve) => { recorder!.onstop = () => resolve(); recorder!.stop(); });
      const ref = await putFile(new Blob(chunks, { type: "video/webm" }));
      onRendered(ref);
    }
  };

  return (
    <div className="grid gap-3">
      <canvas ref={canvas} width={W} height={H} className={cx("mx-auto rounded-xl bg-slate-900", format === "9:16" ? "h-[480px] w-[270px]" : "aspect-video w-full max-w-2xl")} aria-label="Video preview" />
      <div className="flex flex-wrap justify-center gap-2">
        {!playing ? <><Button icon="Play" onClick={() => play(false)}>Preview</Button><Button tone="primary" icon="Download" onClick={() => play(true)}>Render video file</Button></> : <Button icon="Square" onClick={() => { stopRef.current = true; }}>Stop</Button>}
      </div>
      <p className="text-center text-xs text-slate-500">Rendering runs in real time in this browser (WebM). For MP4 at scale, plug in a render service (Remotion, Shotstack or Creatomate) behind the same project data.</p>
    </div>
  );
}
