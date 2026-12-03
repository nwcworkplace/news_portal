"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { aiImage, aiText, aiVoice, autoPhoto, AiCallError, type AiMeta } from "@/lib/ai/client";
import { SECTIONS, SENSITIVITY } from "@/lib/ai/config";
import { putFile } from "@/lib/blobstore";
import { can, getResource, type Rec } from "@/lib/store";
import { data, useCollection } from "@/lib/store/client";
import { useSession } from "@/lib/store/session";
import { MetaLine, StoredAudio, StoredImage, StoredVideo, handoff, saveStory, useAiSettings } from "./ai-kit";
import { Icon } from "./icons";
import { PhotoPicker } from "./photo-picker";
import { RichText } from "./rich-text";
import { ChipInput, isLocked } from "./desk";
import { htmlToParagraphs, paragraphsToHtml } from "@/lib/sanitize";
import { divisions } from "@/lib/data";
import { PLACEMENTS } from "@/lib/store/r-newsroom";
import { SocialPanel } from "./social";
import { StartPanel } from "./composer";
import { SourceMessage } from "./inbox";
import type { StorySocial } from "@/lib/social/client";
import { Button, Card, Field, Notice, PageHeader, Pill, cx, fmtDT, inputCls, toast, toneFor } from "./ui";
import { contextLines, GenerateWithAi, LabelWithAi, specOf } from "./ai-field";

export type Draft = {
  title: string; kicker: string; summary: string; body: string; edition: "bn" | "en"; section: string; author: string; district: string; tags: string[]; flags: string[];
  priority: string; publishAt: string; seoTitle: string; metaDescription: string; slug: string; imageRef: string; imageAlt: string; imageCredit: string; audioRef: string; sources: string; aiAssisted: boolean;
  hanger: string; placement: string; categoryPlacement: string; categories: string[]; division: string; upazila: string; reporters: string[]; sourceLine: string; type: string;
  featured: boolean; editorsPick: boolean; pinned: boolean; scroll: boolean; latest: boolean; liveStory: boolean; photocardCaption: string; sponsor: string; incident: string; bodyHtml: string;
  videoRef: string; videoUrl: string;
};
const ARR = ["tags", "flags", "categories", "reporters"];
const EMPTY: Draft = { title: "", kicker: "", summary: "", body: "", edition: "bn", section: "national", author: "", district: "", tags: [], flags: [], priority: "Normal", publishAt: "", seoTitle: "", metaDescription: "", slug: "", imageRef: "", imageAlt: "", imageCredit: "", audioRef: "", sources: "", aiAssisted: false,
  hanger: "", placement: "None", categoryPlacement: "None", categories: [], division: "", upazila: "", reporters: [], sourceLine: "", type: "news", featured: false, editorsPick: false, pinned: false, scroll: false, latest: true, liveStory: false, photocardCaption: "", sponsor: "", incident: "", bodyHtml: "", videoRef: "", videoUrl: "" };
const REVIEW = ["Submitted", "Under review", "Fact checking", "Legal review"];

function fromRec(r: Rec): Draft {
  const d = { ...EMPTY, ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, r[k] ?? (EMPTY as Record<string, unknown>)[k]])), ...Object.fromEntries(ARR.map((k) => [k, Array.isArray(r[k]) ? r[k] : []])) } as Draft;
  if (!d.bodyHtml && d.body) d.bodyHtml = paragraphsToHtml(d.body.split(/\n{2,}/).map((x) => x.trim()).filter(Boolean));
  if (!d.kicker && r.shoulder) d.kicker = String(r.shoulder);
  return d;
}

export function StoryEditor({ id }: { id?: string }) {
  const router = useRouter();
  const session = useSession();
  const [settings] = useAiSettings();
  const { rows, update } = useCollection("articles");
  const rec = id ? (rows ?? []).find((r) => r.id === id) : undefined;
  const [d, setD] = useState<Draft>({ ...EMPTY });
  const [loaded, setLoaded] = useState(!id);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [meta, setMeta] = useState<AiMeta | null>(null);
  const [ideas, setIdeas] = useState<string[]>([]);
  const [check, setCheck] = useState<string[]>([]);
  const [picker, setPicker] = useState(false);
  const [social, setSocialState] = useState<StorySocial>({ enabled: true });
  const [longHead, setLongHead] = useState(false);
  const authorsC = useCollection("authors");
  const incidentsC = useCollection("incidents");
  const sponsorsC = useCollection("card-sponsors");
  const lockedByOther = rec ? isLocked(rec, session.name) : false;
  // Mark the story as being edited so others see it in the post list and Sort news.
  useEffect(() => {
    if (!id || !rec || isLocked(rec, session.name)) return;
    data.update("articles", id, { lockedBy: session.name, lockedAt: new Date().toISOString() });
    return () => { data.update("articles", id, { lockedBy: "", lockedAt: "" }); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- lock once per opened story
  }, [id, !!rec]);
  const setSocial = (v: StorySocial) => { setSocialState(v); setDirty(true); };
  const r = getResource("articles")!;
  const canPublish = can(session.role, "publish", r);
  const canEdit = can(session.role, "update", r);

  useEffect(() => {
    if (id && rec && !loaded) { setD(fromRec(rec)); setSocialState((rec.social as StorySocial) ?? { enabled: true }); setLoaded(true); }
    if (!id) setD((x) => ({ ...x, author: x.author || session.name }));
  }, [id, rec, loaded, session.name]);

  // Pictures, audio and video corrected in AI Studio (or another tab) show up here without a reload.
  const mediaKey = rec ? [rec.imageRef, rec.imageAlt, rec.imageCredit, rec.audioRef, rec.videoRef, rec.videoUrl].join("|") : "";
  const seenMedia = useRef("");
  useEffect(() => {
    if (!rec || !loaded) return;
    if (!seenMedia.current) { seenMedia.current = mediaKey; return; }
    if (seenMedia.current === mediaKey) return;
    seenMedia.current = mediaKey;
    setD((x) => ({ ...x, imageRef: String(rec.imageRef ?? ""), imageAlt: String(rec.imageAlt ?? ""), imageCredit: String(rec.imageCredit ?? ""), audioRef: String(rec.audioRef ?? ""), videoRef: String(rec.videoRef ?? ""), videoUrl: String(rec.videoUrl ?? "") }));
  }, [mediaKey, loaded]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (p: Partial<Draft>) => {
    // Keep the formatted body and the plain paragraphs (used by AI tools and search) in step.
    const q = { ...p };
    if (q.body !== undefined && q.bodyHtml === undefined) q.bodyHtml = paragraphsToHtml(q.body.split(/\n{2,}/).map((x) => x.trim()).filter(Boolean));
    if (q.bodyHtml !== undefined && q.body === undefined) q.body = htmlToParagraphs(q.bodyHtml).join("\n\n");
    setD((x) => ({ ...x, ...q }));
    setDirty(true);
  };
  const headMax = longHead ? 150 : 90;
  const status = String(rec?.status ?? "Draft");
  const paras = d.body.split(/\n{2,}/).map((x) => x.trim()).filter(Boolean);
  const text = [d.title, d.summary, ...paras].join("\n\n");
  /** The post's own content: what every "Generate with AI" button works from. */
  const storyCtx = () => {
    const content = contextLines([["Headline", d.title], ["Shoulder", d.kicker], ["Hanger", d.hanger], ["Standfirst", d.summary], ["Body", d.body], ["Tags", d.tags], ["Sources", d.sources]]);
    // Section and district are settings, not an idea: send them only with real content.
    return content && `${content}\n${contextLines([["Section", d.section], ["District", d.district]])}`;
  };
  /** A "Generate with AI" button for one text field of the post. Reader-facing text marks the post AI-assisted. */
  const gen = (key: "title" | "kicker" | "hanger" | "summary" | "imageAlt" | "photocardCaption" | "tags" | "seoTitle" | "metaDescription" | "slug", label?: string) => (
    <GenerateWithAi spec={specOf(key, { label, lang })} context={storyCtx} value={d[key] as never} onResult={(v) => set({ [key]: v, ...(["title", "kicker", "hanger", "summary"].includes(key) ? { aiAssisted: true } : {}) } as Partial<Draft>)} />
  );

  const checklist = [
    { ok: d.title.trim().length >= 10 && d.title.length <= headMax, label: `Headline 10–${headMax} characters` },
    { ok: paras.length >= 2, label: "At least two paragraphs" },
    { ok: !!d.section, label: "Section chosen" },
    { ok: !d.imageRef || d.imageAlt.trim().length > 3, label: "Image has alt text" },
    { ok: !!d.seoTitle && !!d.metaDescription, label: "SEO title and description" },
    { ok: !d.aiAssisted || !!d.sources.trim(), label: "AI story lists its sources" },
    { ok: !d.flags.length || REVIEW.includes(status) || status === "Approved", label: "Sensitive story reviewed" },
  ];
  const ready = checklist.every((c) => c.ok);

  /** Creates the post (first save) and returns it. */
  const createNew = async (patch: Record<string, unknown> = {}) => {
    const body = { ...d, social, ...patch } as Record<string, unknown>;
    const created = await saveStory({ title: d.title || "Untitled", kicker: d.kicker, summary: d.summary, body: paras, edition: d.edition, section: d.section, tags: d.tags, district: d.district, seoTitle: d.seoTitle, metaDescription: d.metaDescription, slug: d.slug, imageRef: d.imageRef, imageAlt: d.imageAlt, imageCredit: d.imageCredit, audioRef: d.audioRef, sources: d.sources, flags: d.flags, status: String(patch.status ?? "Draft"), origin: d.aiAssisted ? "ai" : "newsroom" });
    const { title: _t, ...extra } = body; void _t;
    await data.update("articles", created.id, { ...extra, author: d.author || session.name, priority: d.priority, revisions: [{ at: new Date().toISOString(), by: session.name, title: d.title, body: d.body }], social, createdBy: session.name, status: String(patch.status ?? "Draft") });
    return created;
  };

  const persist = async (patch: Record<string, unknown> = {}, note = "Saved") => {
    const body = { ...d, social, ...patch } as Record<string, unknown>;
    const revisions = [...(((rec?.revisions as unknown[]) ?? []) as { at: string; by: string; title: string; body: string }[]), { at: new Date().toISOString(), by: session.name, title: d.title, body: d.body }].slice(-10);
    if (!id) {
      const created = await createNew(patch);
      toast(note);
      router.replace(`/admin/stories/${created.id}`);
      return;
    }
    await update(id, { ...body, origin: rec?.origin || (d.aiAssisted ? "ai" : "newsroom"), revisions, updatedBy: session.name });
    setDirty(false);
    toast(note);
  };

  /** Saves the post (so nothing is lost), then opens an AI Studio page for it. Corrections made there come back to this post. */
  const openStudio = async (path: string) => {
    let pid = id;
    if (!pid) pid = (await createNew()).id;
    else if (dirty) await update(pid, { ...d, social, updatedBy: session.name });
    router.push(`${path}?post=${encodeURIComponent(pid)}`);
  };

  const submit = () => {
    const to = d.flags.includes("Court matter") || d.flags.includes("National security") ? "Legal review" : d.flags.includes("Unverified viral claim") || d.flags.includes("Health claim") ? "Fact checking" : "Submitted";
    return persist({ status: to }, to === "Submitted" ? "Sent for review" : `Routed to ${to.toLowerCase()} because of its sensitivity flags`);
  };

  const ai = async (label: string, fn: () => Promise<void>) => {
    setBusy(label); setErr("");
    try { await fn(); } catch (e) { setErr(e instanceof AiCallError ? e.message : "AI request failed."); }
    setBusy("");
  };
  const lang = d.edition;

  if (id && rows !== null && !rec) return <Notice tone="bad">Story not found in this browser's data. <Link href="/admin/articles" className="underline">All stories</Link></Notice>;

  return (
    <div>
      <PageHeader title={id ? "Edit story" : "New story"} icon="PenLine"
        sub={<span className="flex flex-wrap items-center gap-2"><Pill tone={toneFor(status)}>{status}</Pill>{d.aiAssisted && <Pill tone="ai"><Icon name="Sparkles" size={12} />AI-assisted</Pill>}{rec && <span>Updated {fmtDT(rec.updatedAt)}</span>}{dirty && <span className="text-amber-700">Unsaved changes</span>}</span>}
        actions={<>
          {id && <Link href={`/story?id=${encodeURIComponent(id)}`} target="_blank" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"><Icon name="Eye" size={15} />Preview</Link>}
          <Button icon="Save" disabled={!canEdit} onClick={() => persist()}>Save</Button>
          {!REVIEW.includes(status) && status !== "Published" && <Button tone="primary" icon="Send" disabled={!canEdit || !d.title} onClick={submit}>Submit for review</Button>}
          {REVIEW.includes(status) && canPublish && <Button tone="primary" icon="Check" onClick={() => persist({ status: "Approved" }, "Approved")}>Approve</Button>}
          {canPublish && <Button tone="success" icon="Rocket" disabled={!ready} title={ready ? "" : "Complete the checklist first"} onClick={() => persist(d.publishAt && new Date(d.publishAt) > new Date() ? { status: "Scheduled" } : { status: "Published", publishAt: d.publishAt || new Date().toISOString().slice(0, 16) }, d.publishAt && new Date(d.publishAt) > new Date() ? "Scheduled" : "Published")}>{d.publishAt && new Date(d.publishAt) > new Date() ? "Schedule" : "Publish"}</Button>}
        </>} />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid content-start gap-5">
          {!id && <StartPanel lang={lang} onFill={(p) => { set(p); toast("Draft filled: check and edit it below"); }} />}
          <Card>
            <div className="grid gap-4">
              {lockedByOther && <Notice tone="warn">{String(rec?.lockedBy)} is editing this story (since {fmtDT(rec?.lockedAt)}). Your changes may overwrite theirs.</Notice>}
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Shoulder (above the headline)" action={gen("kicker", "Shoulder")}><input className={cx(inputCls, lang === "bn" && "font-bn")} value={d.kicker} onChange={(e) => set({ kicker: e.target.value })} placeholder="e.g. সর্বশেষ" /></Field>
                <Field label="Hanger (after the headline)" action={gen("hanger")}><input className={cx(inputCls, lang === "bn" && "font-bn")} value={d.hanger} onChange={(e) => set({ hanger: e.target.value })} /></Field>
              </div>
              <Field label="Main headline" required action={gen("title", "Headline")} hint={<span>{d.title.length}/{headMax} <button type="button" className="ml-1 text-primary hover:underline" onClick={() => setLongHead(!longHead)}>{longHead ? "Normal limit" : "Increase limit"}</button></span>}><input className={cx(inputCls, "text-xl font-bold", lang === "bn" && "font-bn", d.title.length > headMax && "border-red-400")} value={d.title} onChange={(e) => set({ title: e.target.value })} /></Field>
              {ideas.length > 0 && <div className="flex flex-wrap gap-2">{ideas.map((h) => <button key={h} type="button" onClick={() => set({ title: h })} className="rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-left text-xs text-violet-800 hover:border-violet-400">{h}</button>)}</div>}
              <Field label="Standfirst" action={gen("summary", "Standfirst")}><textarea rows={2} className={cx(inputCls, lang === "bn" && "font-bn")} value={d.summary} onChange={(e) => set({ summary: e.target.value })} /></Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Author / reporter" hint="Press Enter after each name."><ChipInput label="Authors and reporters" value={d.reporters} onChange={(v) => set({ reporters: v })} /></Field>
                <Field label="Source line" hint="e.g. নিজস্ব প্রতিবেদক, ঢাকা"><input className={cx(inputCls, lang === "bn" && "font-bn")} value={d.sourceLine} onChange={(e) => set({ sourceLine: e.target.value })} list="tn-authors" /></Field>
                <datalist id="tn-authors">{(authorsC.rows ?? []).map((a) => <option key={a.id} value={String(a.name)} />)}</datalist>
              </div>
              <div><LabelWithAi label="Body"><GenerateWithAi spec={specOf("body", { lang })} context={storyCtx} value={d.bodyHtml} onResult={(v) => set(/<[a-z]/i.test(v) || !v ? { bodyHtml: v, aiAssisted: true } : { body: v, aiAssisted: true })} /></LabelWithAi><RichText value={d.bodyHtml} onChange={(h) => set({ bodyHtml: h })} lang={lang} placeholder="Write the story…" /></div>
              <Field label="Sources (one per line)"><textarea rows={2} className={inputCls} value={d.sources} onChange={(e) => set({ sources: e.target.value })} /></Field>
            </div>
          </Card>
          <div className="grid gap-5 md:grid-cols-2">
            <Card title="Featured image">
              <div className="grid gap-3">
                <StoredImage refId={d.imageRef} alt={d.imageAlt} className="aspect-[3/2] w-full" />
                <Field label="Alt text" action={gen("imageAlt")}><input className={inputCls} value={d.imageAlt} onChange={(e) => set({ imageAlt: e.target.value })} /></Field>
                <Field label="Credit" hint="Shown under the photo, e.g. “ছবি: নিজস্ব আলোকচিত্রী”."><input className={inputCls} value={d.imageCredit} onChange={(e) => set({ imageCredit: e.target.value })} /></Field>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" tone="primary" icon="Images" onClick={() => setPicker(true)}>Free photos</Button>
                  <Button size="sm" tone="ai" icon="Wand2" busy={busy === "photo"} disabled={!d.title.trim()} title="AI finds a matching free photo" onClick={() => ai("photo", async () => { const t = await aiText("tags", { language: lang, text: text || d.title }); const p = await autoPhoto({ query: [...t.output.tags.filter((x) => /^[\x00-\x7F]+$/.test(x)).slice(0, 3)].join(" "), title: d.title, section: d.section, tags: [...d.tags, ...t.output.tags], summary: d.summary, lang }); if (p) set(p); else toast("No matching photo found", "warn"); setMeta(t.meta); })}>Auto-pick photo</Button>
                  <GenerateWithAi spec={{ label: "Image", guide: "an editorial illustration.", lang }} context={storyCtx} value={{ imageRef: d.imageRef, imageAlt: d.imageAlt, imageCredit: d.imageCredit }}
                    generate={async (ctx, l) => { const p = await aiText("image_prompt", { language: l, text: ctx, extra: settings.imageStyle }); const img = await aiImage(p.output.prompt, "1536x1024", `Image: ${d.title || ctx.slice(0, 60)}`); setMeta(img.meta); return { imageRef: await putFile(img.dataUrl), imageAlt: p.output.alt, imageCredit: l === "bn" ? "এআই দিয়ে তৈরি প্রতীকী ছবি" : "AI-generated illustration" }; }}
                    onResult={(p) => set({ ...p, ...(p.imageRef && p.imageRef !== d.imageRef ? { aiAssisted: true } : {}) })} />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"><Icon name="Upload" size={14} />Upload<input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) set({ imageRef: await putFile(f), imageCredit: "" }); }} /></label>
                  {d.imageRef && <Button size="sm" tone="ghost" icon="Trash2" onClick={() => set({ imageRef: "", imageCredit: "" })}>Remove</Button>}
                </div>
                <Button size="sm" icon="ImagePlus" onClick={() => openStudio("/admin/ai/images")}>Correct in Image Studio</Button>
                {!d.imageRef && <p className="text-xs text-slate-500">No photo chosen: the website shows a matching free photo from the built-in library automatically.</p>}
                <PhotoPicker open={picker} onClose={() => setPicker(false)} lang={lang} query={d.tags.filter((x) => /^[\x00-\x7F]+$/.test(x)).slice(0, 2).join(" ") || d.section} onPick={(p) => set(p)} />
              </div>
            </Card>
            <Card title="Audio version">
              <div className="grid gap-3">
                {d.audioRef ? <StoredAudio refId={d.audioRef} /> : <p className="text-sm text-slate-500">Readers get a “Listen” button when the story has audio.</p>}
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" tone="ai" icon="Mic" busy={busy === "voice"} disabled={!text.trim()} aria-label="Generate with AI: audio" title="Read the story aloud with an AI voice" className="rounded-full" onClick={() => ai("voice", async () => { const v = await aiVoice(text, lang, `Audio: ${d.title}`); setMeta(v.meta); if (v.blob) set({ audioRef: await putFile(v.blob) }); else toast("Demo mode: connect a voice service to create an audio file", "warn"); })}>Generate with AI</Button>
                  {d.audioRef && <Button size="sm" tone="ghost" icon="Trash2" onClick={() => set({ audioRef: "" })}>Remove</Button>}
                </div>
                <Button size="sm" icon="Mic" onClick={() => openStudio("/admin/ai/voice")}>Correct in Voice Studio</Button>
              </div>
            </Card>
            <Card title="Video (with voice)" className="md:col-span-2">
              <div className="grid gap-3 md:grid-cols-[minmax(0,22rem)_1fr]">
                {d.videoUrl || d.videoRef ? <StoredVideo refId={d.videoUrl || d.videoRef} /> : <p className="grid min-h-24 place-items-center rounded-xl bg-slate-50 p-4 text-center text-sm text-slate-500">No video yet. Make one here, or let a reporter&apos;s clip be edited automatically.</p>}
                <div className="grid content-start gap-2 text-sm text-slate-600">
                  <p>A news video with narration, captions and the True News logo. It is posted to YouTube and social media together with the story when you publish.</p>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" tone="ai" icon="Clapperboard" disabled={!text.trim()} onClick={async () => { handoff("video", { title: d.title, text, lang }); await openStudio("/admin/ai/video"); }}>{d.videoRef || d.videoUrl ? "Make a new video" : "Make a video"}</Button>
                    <Button size="sm" icon="Film" onClick={() => openStudio("/admin/ai/video")}>Correct in Video Studio</Button>
                    {(d.videoRef || d.videoUrl) && <Button size="sm" tone="ghost" icon="Trash2" onClick={() => set({ videoRef: "", videoUrl: "" })}>Remove video</Button>}
                  </div>
                </div>
              </div>
            </Card>
          </div>
          {Array.isArray(rec?.revisions) && (rec!.revisions as unknown[]).length > 0 && (
            <Card title="Revisions">
              <ul className="grid gap-2 text-sm">{(rec!.revisions as { at: string; by: string; title: string; body: string }[]).slice().reverse().map((v, i) => <li key={i} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2"><span className="min-w-0 truncate">{v.title} <span className="text-xs text-slate-500">· {v.by} · {fmtDT(v.at)}</span></span><Button size="sm" tone="ghost" icon="Undo2" onClick={() => set({ title: v.title, body: v.body })}>Restore</Button></li>)}</ul>
            </Card>
          )}
        </div>

        <div className="grid min-w-0 content-start gap-5 [&>*]:min-w-0 [&_select]:min-w-0">
          {rec?.tipId ? <SourceMessage tipId={String(rec.tipId)} onGenerated={(sid) => router.push(`/admin/stories/${sid}`)} /> : null}
          <Card title={<span className="flex items-center gap-2"><Icon name="Sparkles" size={16} className="text-violet-600" />AI assistant</span>}>
            <div className="grid gap-2">
              <div className="grid grid-cols-2 gap-2 [&>button]:min-w-0">
                <Button size="sm" busy={busy === "headlines"} disabled={!text.trim()} onClick={() => ai("headlines", async () => { const r = await aiText("headlines", { language: lang, text }); setIdeas(r.output.headlines.map((h) => h.text)); setMeta(r.meta); })}>Headline ideas</Button>
                <Button size="sm" busy={busy === "summary"} disabled={!paras.length} onClick={() => ai("summary", async () => { const r = await aiText("summary", { language: lang, text }); set({ summary: r.output.summary, aiAssisted: true }); setMeta(r.meta); })}>Write standfirst</Button>
                <Button size="sm" busy={busy === "seo"} disabled={!text.trim()} onClick={() => ai("seo", async () => { const r = await aiText("seo", { language: lang, text }); set({ seoTitle: r.output.seoTitle, metaDescription: r.output.metaDescription, slug: r.output.slug }); setMeta(r.meta); })}>SEO fields</Button>
                <Button size="sm" busy={busy === "tags"} disabled={!text.trim()} onClick={() => ai("tags", async () => { const r = await aiText("tags", { language: lang, text }); set({ tags: r.output.tags, section: r.output.section, district: r.output.district || d.district }); setMeta(r.meta); })}>Tags & section</Button>
              </div>
              <Field label="Rewrite the body">
                <select className={inputCls} value="" disabled={!paras.length || !!busy} onChange={(e) => { const mode = e.target.value; if (!mode) return; ai("rewrite", async () => { const r = await aiText("rewrite", { language: lang, text: d.body, mode }); set({ body: r.output.text, aiAssisted: true }); setMeta(r.meta); toast(r.output.changes.slice(0, 2).join(" · ") || "Rewritten"); }); }}>
                  <option value="">Choose…</option><option>Tighten to about 250 words</option><option>Expand with more context from the sources</option><option>Simplify for general readers</option><option>Fix grammar and spelling only</option><option>Make the tone more neutral</option>
                </select>
              </Field>
              <Button size="sm" icon="BadgeCheck" busy={busy === "check"} disabled={!paras.length} onClick={() => ai("check", async () => { const r = await aiText("factcheck", { language: lang, text, sources: d.sources }); setCheck([r.output.overall, ...r.output.claims.map((c) => `[${c.risk}] ${c.claim} → ${c.howToVerify}`), ...r.output.legalRisks.map((x) => `⚖ ${x}`), ...r.output.missingAttribution.map((x) => `❝ needs attribution: ${x}`)]); setMeta(r.meta); })}>Fact-check assistant</Button>
              {check.length > 0 && <ul className="grid max-h-56 gap-1 overflow-y-auto rounded-xl bg-slate-50 p-2.5 text-xs">{check.map((c, i) => <li key={i}>{c}</li>)}</ul>}
              <div className="grid grid-cols-2 gap-2">
                <Button size="sm" icon="Languages" busy={busy === "translate"} disabled={!paras.length || !id} title={id ? "" : "Save first"} onClick={() => ai("translate", async () => { const target = lang === "bn" ? "en" : "bn"; const t = await aiText("translate", { language: lang, target, text }); const c = await saveStory({ title: t.output.headline, summary: t.output.standfirst, body: t.output.body, edition: target, section: d.section, tags: d.tags, imageRef: d.imageRef, imageAlt: d.imageAlt, imageCredit: d.imageCredit, sources: d.sources, flags: d.flags, status: "Draft", origin: "ai", via: "Translation", counterpart: id }); toast("Translation saved as a draft"); router.push(`/admin/stories/${c.id}`); })}>Translate</Button>
                <Button size="sm" icon="Bell" busy={busy === "push"} disabled={!d.title} onClick={() => ai("push", async () => { const p = await aiText("push", { language: lang, text }); await data.create("push", { title: `${p.output.title} — ${p.output.body}`, audience: lang === "bn" ? "All Bangla readers" : "All English readers", sentAt: "", status: "Draft", ctr: 0, sentBy: "" }); toast("Push alert drafted (Audience → Push alerts)"); })}>Push alert</Button>
              </div>
              <MetaLine meta={meta} />
              {err && <Notice tone="bad">{err}</Notice>}
            </div>
          </Card>
          <Card title="Publishing">
            <div className="grid min-w-0 grid-cols-1 gap-3 [&_select]:min-w-0">
              <div className="grid grid-cols-2 gap-2">
                <Field label="Edition"><select className={inputCls} value={d.edition} onChange={(e) => set({ edition: e.target.value as "bn" })}><option value="bn">বাংলা</option><option value="en">English</option></select></Field>
                <Field label="Section"><select className={inputCls} value={d.section} onChange={(e) => set({ section: e.target.value })}>{SECTIONS.map((s) => <option key={s}>{s}</option>)}</select></Field>
                <Field label="Priority"><select className={inputCls} value={d.priority} onChange={(e) => set({ priority: e.target.value })}><option>Normal</option><option>Developing</option><option>Breaking</option></select></Field>
                <Field label="Content type"><select className={inputCls} value={d.type} onChange={(e) => set({ type: e.target.value })}>{["news", "photo", "video", "feature", "explainer", "opinion", "interview", "factcheck", "obituary", "sponsored"].map((t) => <option key={t}>{t}</option>)}</select></Field>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Home placement"><select className={cx(inputCls, d.placement !== "None" && "border-red-300 bg-red-50 font-semibold text-red-700")} value={d.placement} onChange={(e) => set({ placement: e.target.value })}>{PLACEMENTS.map((p) => <option key={p}>{p}</option>)}</select></Field>
                <Field label="Category page"><select className={inputCls} value={d.categoryPlacement} onChange={(e) => set({ categoryPlacement: e.target.value })}>{PLACEMENTS.map((p) => <option key={p}>{p}</option>)}</select></Field>
              </div>
              <div>
                <p className="mb-1.5 text-sm font-medium text-slate-700">Also show in</p>
                <div className="flex flex-wrap gap-1.5">{SECTIONS.filter((x) => x !== d.section && x !== "law-crime").map((x) => <button key={x} type="button" onClick={() => set({ categories: d.categories.includes(x) ? d.categories.filter((c) => c !== x) : [...d.categories, x] })} className={cx("rounded-full border px-2.5 py-1 text-xs", d.categories.includes(x) ? "border-primary bg-primary-soft text-primary-ink" : "border-slate-200 text-slate-600")}>{x}</button>)}</div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Field label="Division"><select className={inputCls} value={d.division} onChange={(e) => set({ division: e.target.value, district: "" })}><option value="">—</option>{divisions.map((v) => <option key={v.slug} value={v.slug}>{v.name.en}</option>)}</select></Field>
                <Field label="District"><select className={inputCls} value={d.district} onChange={(e) => set({ district: e.target.value })}><option value="">—</option>{(divisions.find((v) => v.slug === d.division)?.districts ?? divisions.flatMap((v) => v.districts)).map((x) => <option key={x.slug} value={x.slug}>{x.name.en}</option>)}</select></Field>
                <Field label="Upazila"><input className={inputCls} value={d.upazila} onChange={(e) => set({ upazila: e.target.value })} /></Field>
              </div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 rounded-xl bg-slate-50 p-3 text-sm">
                {([["featured", "Featured"], ["editorsPick", "Editor's pick"], ["pinned", "Pin to top"], ["scroll", "Show in ticker"], ["latest", "In latest news"], ["liveStory", "Live update story"]] as const).map(([k, l]) => <label key={k} className="flex items-center gap-2"><input type="checkbox" className="accent-primary" checked={!!d[k]} onChange={(e) => set({ [k]: e.target.checked } as Partial<Draft>)} />{l}</label>)}
              </div>
              {d.liveStory && <p className="text-xs text-slate-500">Add timed updates under <Link href="/admin/live-updates" className="text-primary underline">Live updates</Link>; choose this story as the live story.</p>}
              <Field label="Incident"><select className={inputCls} value={d.incident} onChange={(e) => set({ incident: e.target.value })}><option value="">None</option>{(incidentsC.rows ?? []).map((x) => <option key={x.id} value={x.id}>{String(x.name)}</option>)}</select></Field>
              <Field label="Photocard caption" action={gen("photocardCaption")} hint="Short headline for the social photocard (optional)."><input className={cx(inputCls, lang === "bn" && "font-bn")} value={d.photocardCaption} onChange={(e) => set({ photocardCaption: e.target.value })} /></Field>
              <Field label="Photocard sponsor strip"><select className={inputCls} value={d.sponsor} onChange={(e) => set({ sponsor: e.target.value })}><option value="">Active sponsor (automatic)</option>{(sponsorsC.rows ?? []).map((x) => <option key={x.id} value={x.id}>{String(x.title)}{x.status !== "Active" ? " (inactive)" : ""}</option>)}</select></Field>
              <Field label="Byline"><input className={inputCls} value={d.author} onChange={(e) => set({ author: e.target.value })} /></Field>
              <Field label="Publish at (leave empty for now)"><input type="datetime-local" className={inputCls} value={d.publishAt} onChange={(e) => set({ publishAt: e.target.value })} /></Field>
              <Field label="Tags" action={gen("tags")}><input className={inputCls} value={d.tags.join(", ")} onChange={(e) => set({ tags: e.target.value.split(",").map((x) => x.trim()).filter(Boolean) })} /></Field>
              <div>
                <p className="mb-1.5 text-sm font-medium text-slate-700">Sensitivity</p>
                <div className="flex flex-wrap gap-1.5">{SENSITIVITY.map((f) => <button key={f} type="button" onClick={() => set({ flags: d.flags.includes(f) ? d.flags.filter((x) => x !== f) : [...d.flags, f] })} className={cx("rounded-full border px-2.5 py-1 text-xs", d.flags.includes(f) ? "border-red-300 bg-red-50 text-red-700" : "border-slate-200 text-slate-600")}>{f}</button>)}</div>
                <p className="mt-1 text-xs text-slate-500">Court and security matters go to legal review; unverified or health claims go to fact checking.</p>
              </div>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-primary" checked={d.aiAssisted} onChange={(e) => set({ aiAssisted: e.target.checked })} />AI-assisted (shown to readers)</label>
            </div>
          </Card>
          <SocialPanel story={{ id, title: d.title, summary: d.summary, body: d.body, edition: d.edition, section: d.section, priority: d.priority, imageRef: d.imageRef, tags: d.tags, publishAt: d.publishAt, division: d.division, district: d.district }} value={social} onChange={setSocial} published={status === "Published"} />
          <Card title="SEO">
            <div className="grid gap-3 [&>*]:min-w-0">
              <Field label="SEO title" action={gen("seoTitle")} hint={`${d.seoTitle.length}/60`}><input className={inputCls} value={d.seoTitle} onChange={(e) => set({ seoTitle: e.target.value })} /></Field>
              <Field label="Meta description" action={gen("metaDescription")} hint={`${d.metaDescription.length}/155`}><textarea rows={2} className={inputCls} value={d.metaDescription} onChange={(e) => set({ metaDescription: e.target.value })} /></Field>
              <Field label="URL slug" action={gen("slug")}><input className={cx(inputCls, "font-mono text-xs")} value={d.slug} onChange={(e) => set({ slug: e.target.value })} /></Field>
              <div className="rounded-xl border border-slate-200 p-3 text-sm"><p className="truncate text-[#1a0dab]">{d.seoTitle || d.title || "Headline"}</p><p className="truncate text-xs text-emerald-700">truenews.press › {d.section} › {d.slug || "story"}</p><p className="line-clamp-2 text-xs text-slate-600">{d.metaDescription || d.summary}</p></div>
            </div>
          </Card>
          <Card title="Publish checklist">
            <ul className="grid gap-1.5 text-sm">{checklist.map((c) => <li key={c.label} className="flex items-center gap-2"><Icon name={c.ok ? "CircleCheck" : "Circle"} size={16} className={c.ok ? "text-mint" : "text-slate-300"} />{c.label}</li>)}</ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
