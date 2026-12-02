"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { aiImage, aiText, aiVoice, autoPhoto, AiCallError, type AiMeta } from "@/lib/ai/client";
import { SECTIONS, SENSITIVITY } from "@/lib/ai/config";
import { putFile } from "@/lib/blobstore";
import { can, getResource, type Rec } from "@/lib/store";
import { data, useCollection } from "@/lib/store/client";
import { useSession } from "@/lib/store/session";
import { MetaLine, StoredAudio, StoredImage, handoff, saveStory, useAiSettings } from "./ai-kit";
import { Icon } from "./icons";
import { PhotoPicker } from "./photo-picker";
import { SocialPanel } from "./social";
import type { StorySocial } from "@/lib/social/client";
import { Button, Card, Field, Notice, PageHeader, Pill, cx, fmtDT, inputCls, toast, toneFor } from "./ui";

type Draft = {
  title: string; kicker: string; summary: string; body: string; edition: "bn" | "en"; section: string; author: string; district: string; tags: string[]; flags: string[];
  priority: string; publishAt: string; seoTitle: string; metaDescription: string; slug: string; imageRef: string; imageAlt: string; imageCredit: string; audioRef: string; sources: string; aiAssisted: boolean;
};
const EMPTY: Draft = { title: "", kicker: "", summary: "", body: "", edition: "bn", section: "national", author: "", district: "", tags: [], flags: [], priority: "Normal", publishAt: "", seoTitle: "", metaDescription: "", slug: "", imageRef: "", imageAlt: "", imageCredit: "", audioRef: "", sources: "", aiAssisted: false };
const REVIEW = ["Submitted", "Under review", "Fact checking", "Legal review"];

function fromRec(r: Rec): Draft {
  return { ...EMPTY, ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, r[k] ?? (EMPTY as Record<string, unknown>)[k]])), tags: Array.isArray(r.tags) ? (r.tags as string[]) : [], flags: Array.isArray(r.flags) ? (r.flags as string[]) : [] } as Draft;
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
  const setSocial = (v: StorySocial) => { setSocialState(v); setDirty(true); };
  const r = getResource("articles")!;
  const canPublish = can(session.role, "publish", r);
  const canEdit = can(session.role, "update", r);

  useEffect(() => {
    if (id && rec && !loaded) { setD(fromRec(rec)); setSocialState((rec.social as StorySocial) ?? { enabled: true }); setLoaded(true); }
    if (!id) setD((x) => ({ ...x, author: x.author || session.name }));
  }, [id, rec, loaded, session.name]);

  const set = (p: Partial<Draft>) => { setD((x) => ({ ...x, ...p })); setDirty(true); };
  const status = String(rec?.status ?? "Draft");
  const paras = d.body.split(/\n{2,}/).map((x) => x.trim()).filter(Boolean);
  const text = [d.title, d.summary, ...paras].join("\n\n");

  const checklist = [
    { ok: d.title.trim().length >= 10 && d.title.length <= 90, label: "Headline 10–90 characters" },
    { ok: paras.length >= 2, label: "At least two paragraphs" },
    { ok: !!d.section, label: "Section chosen" },
    { ok: !d.imageRef || d.imageAlt.trim().length > 3, label: "Image has alt text" },
    { ok: !!d.seoTitle && !!d.metaDescription, label: "SEO title and description" },
    { ok: !d.aiAssisted || !!d.sources.trim(), label: "AI story lists its sources" },
    { ok: !d.flags.length || REVIEW.includes(status) || status === "Approved", label: "Sensitive story reviewed" },
  ];
  const ready = checklist.every((c) => c.ok);

  const persist = async (patch: Record<string, unknown> = {}, note = "Saved") => {
    const body = { ...d, social, ...patch } as Record<string, unknown>;
    const revisions = [...(((rec?.revisions as unknown[]) ?? []) as { at: string; by: string; title: string; body: string }[]), { at: new Date().toISOString(), by: session.name, title: d.title, body: d.body }].slice(-10);
    if (!id) {
      const created = await saveStory({ title: d.title || "Untitled", kicker: d.kicker, summary: d.summary, body: paras, edition: d.edition, section: d.section, tags: d.tags, district: d.district, seoTitle: d.seoTitle, metaDescription: d.metaDescription, slug: d.slug, imageRef: d.imageRef, imageAlt: d.imageAlt, imageCredit: d.imageCredit, audioRef: d.audioRef, sources: d.sources, flags: d.flags, status: String(patch.status ?? "Draft"), origin: d.aiAssisted ? "ai" : "newsroom" });
      await data.update("articles", created.id, { author: d.author || session.name, priority: d.priority, revisions, social });
      toast(note);
      router.replace(`/admin/stories/${created.id}`);
      return;
    }
    await update(id, { ...body, origin: rec?.origin || (d.aiAssisted ? "ai" : "newsroom"), revisions });
    setDirty(false);
    toast(note);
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
      <div className="grid gap-5 xl:grid-cols-[1fr_22rem]">
        <div className="grid content-start gap-5">
          <Card>
            <div className="grid gap-4">
              <Field label="Kicker"><input className={inputCls} value={d.kicker} onChange={(e) => set({ kicker: e.target.value })} placeholder="e.g. সর্বশেষ" /></Field>
              <Field label="Headline" required hint={`${d.title.length}/90`}><input className={cx(inputCls, "text-xl font-bold", lang === "bn" && "font-bn")} value={d.title} onChange={(e) => set({ title: e.target.value })} /></Field>
              {ideas.length > 0 && <div className="flex flex-wrap gap-2">{ideas.map((h) => <button key={h} type="button" onClick={() => set({ title: h })} className="rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-left text-xs text-violet-800 hover:border-violet-400">{h}</button>)}</div>}
              <Field label="Standfirst"><textarea rows={2} className={cx(inputCls, lang === "bn" && "font-bn")} value={d.summary} onChange={(e) => set({ summary: e.target.value })} /></Field>
              <Field label="Body" hint="One paragraph per block; leave an empty line between paragraphs."><textarea rows={16} className={cx(inputCls, "leading-7", lang === "bn" && "font-bn text-[1rem]")} value={d.body} onChange={(e) => set({ body: e.target.value })} /></Field>
              <Field label="Sources (one per line)"><textarea rows={2} className={inputCls} value={d.sources} onChange={(e) => set({ sources: e.target.value })} /></Field>
            </div>
          </Card>
          <div className="grid gap-5 md:grid-cols-2">
            <Card title="Featured image">
              <div className="grid gap-3">
                <StoredImage refId={d.imageRef} alt={d.imageAlt} className="aspect-[3/2] w-full" />
                <Field label="Alt text"><input className={inputCls} value={d.imageAlt} onChange={(e) => set({ imageAlt: e.target.value })} /></Field>
                <Field label="Credit" hint="Shown under the photo, e.g. “ছবি: নিজস্ব আলোকচিত্রী”."><input className={inputCls} value={d.imageCredit} onChange={(e) => set({ imageCredit: e.target.value })} /></Field>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" tone="primary" icon="Images" onClick={() => setPicker(true)}>Free photos</Button>
                  <Button size="sm" tone="ai" icon="Wand2" busy={busy === "photo"} disabled={!d.title.trim()} title="AI finds a matching free photo" onClick={() => ai("photo", async () => { const t = await aiText("tags", { language: lang, text: text || d.title }); const p = await autoPhoto({ query: [...t.output.tags.filter((x) => /^[\x00-\x7F]+$/.test(x)).slice(0, 3)].join(" "), title: d.title, section: d.section, tags: [...d.tags, ...t.output.tags], summary: d.summary, lang }); if (p) set(p); else toast("No matching photo found", "warn"); setMeta(t.meta); })}>Auto-pick photo</Button>
                  <Button size="sm" tone="ai" icon="ImagePlus" busy={busy === "image"} disabled={!text.trim()} onClick={() => ai("image", async () => { const p = await aiText("image_prompt", { language: lang, text, extra: settings.imageStyle }); const img = await aiImage(p.output.prompt, "1536x1024", `Image: ${d.title}`); set({ imageRef: await putFile(img.dataUrl), imageAlt: p.output.alt, imageCredit: lang === "bn" ? "এআই দিয়ে তৈরি প্রতীকী ছবি" : "AI-generated illustration", aiAssisted: true }); setMeta(img.meta); })}>AI illustration</Button>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"><Icon name="Upload" size={14} />Upload<input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) set({ imageRef: await putFile(f), imageCredit: "" }); }} /></label>
                  {d.imageRef && <Button size="sm" tone="ghost" icon="Trash2" onClick={() => set({ imageRef: "", imageCredit: "" })}>Remove</Button>}
                </div>
                {!d.imageRef && <p className="text-xs text-slate-500">No photo chosen: the website shows a matching free photo from the built-in library automatically.</p>}
                <PhotoPicker open={picker} onClose={() => setPicker(false)} lang={lang} query={d.tags.filter((x) => /^[\x00-\x7F]+$/.test(x)).slice(0, 2).join(" ") || d.section} onPick={(p) => set(p)} />
              </div>
            </Card>
            <Card title="Audio version">
              <div className="grid gap-3">
                {d.audioRef ? <StoredAudio refId={d.audioRef} /> : <p className="text-sm text-slate-500">Readers get a “Listen” button when the story has audio.</p>}
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" tone="ai" icon="Mic" busy={busy === "voice"} disabled={!text.trim()} onClick={() => ai("voice", async () => { const v = await aiVoice(text, lang, `Audio: ${d.title}`); setMeta(v.meta); if (v.blob) set({ audioRef: await putFile(v.blob) }); else toast("Demo mode: connect a voice service to create an audio file", "warn"); })}>Generate audio</Button>
                  <Button size="sm" tone="ghost" icon="Clapperboard" onClick={() => { handoff("video", { title: d.title, text, lang }); router.push("/admin/ai/video"); }}>Make a video</Button>
                  {d.audioRef && <Button size="sm" tone="ghost" icon="Trash2" onClick={() => set({ audioRef: "" })}>Remove</Button>}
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

        <div className="grid content-start gap-5">
          <Card title={<span className="flex items-center gap-2"><Icon name="Sparkles" size={16} className="text-violet-600" />AI assistant</span>}>
            <div className="grid gap-2">
              <div className="grid grid-cols-2 gap-2">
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
                <Button size="sm" icon="Languages" busy={busy === "translate"} disabled={!paras.length || !id} title={id ? "" : "Save first"} onClick={() => ai("translate", async () => { const target = lang === "bn" ? "en" : "bn"; const t = await aiText("translate", { language: lang, target, text }); const c = await saveStory({ title: t.output.headline, summary: t.output.standfirst, body: t.output.body, edition: target, section: d.section, tags: d.tags, imageRef: d.imageRef, imageAlt: d.imageAlt, imageCredit: d.imageCredit, sources: d.sources, flags: d.flags, status: "Draft", origin: "ai", counterpart: id }); toast("Translation saved as a draft"); router.push(`/admin/stories/${c.id}`); })}>Translate</Button>
                <Button size="sm" icon="Bell" busy={busy === "push"} disabled={!d.title} onClick={() => ai("push", async () => { const p = await aiText("push", { language: lang, text }); await data.create("push", { title: `${p.output.title} — ${p.output.body}`, audience: lang === "bn" ? "All Bangla readers" : "All English readers", sentAt: "", status: "Draft", ctr: 0, sentBy: "" }); toast("Push alert drafted (Audience → Push alerts)"); })}>Push alert</Button>
              </div>
              <MetaLine meta={meta} />
              {err && <Notice tone="bad">{err}</Notice>}
            </div>
          </Card>
          <Card title="Publishing">
            <div className="grid gap-3">
              <div className="grid grid-cols-2 gap-2">
                <Field label="Edition"><select className={inputCls} value={d.edition} onChange={(e) => set({ edition: e.target.value as "bn" })}><option value="bn">বাংলা</option><option value="en">English</option></select></Field>
                <Field label="Section"><select className={inputCls} value={d.section} onChange={(e) => set({ section: e.target.value })}>{SECTIONS.map((s) => <option key={s}>{s}</option>)}</select></Field>
                <Field label="Priority"><select className={inputCls} value={d.priority} onChange={(e) => set({ priority: e.target.value })}><option>Normal</option><option>Developing</option><option>Breaking</option></select></Field>
                <Field label="District"><input className={inputCls} value={d.district} onChange={(e) => set({ district: e.target.value })} placeholder="e.g. patuakhali" /></Field>
              </div>
              <Field label="Byline"><input className={inputCls} value={d.author} onChange={(e) => set({ author: e.target.value })} /></Field>
              <Field label="Publish at (leave empty for now)"><input type="datetime-local" className={inputCls} value={d.publishAt} onChange={(e) => set({ publishAt: e.target.value })} /></Field>
              <Field label="Tags"><input className={inputCls} value={d.tags.join(", ")} onChange={(e) => set({ tags: e.target.value.split(",").map((x) => x.trim()).filter(Boolean) })} /></Field>
              <div>
                <p className="mb-1.5 text-sm font-medium text-slate-700">Sensitivity</p>
                <div className="flex flex-wrap gap-1.5">{SENSITIVITY.map((f) => <button key={f} type="button" onClick={() => set({ flags: d.flags.includes(f) ? d.flags.filter((x) => x !== f) : [...d.flags, f] })} className={cx("rounded-full border px-2.5 py-1 text-xs", d.flags.includes(f) ? "border-red-300 bg-red-50 text-red-700" : "border-slate-200 text-slate-600")}>{f}</button>)}</div>
                <p className="mt-1 text-xs text-slate-500">Court and security matters go to legal review; unverified or health claims go to fact checking.</p>
              </div>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-primary" checked={d.aiAssisted} onChange={(e) => set({ aiAssisted: e.target.checked })} />AI-assisted (shown to readers)</label>
            </div>
          </Card>
          <SocialPanel story={{ id, title: d.title, summary: d.summary, body: d.body, edition: d.edition, section: d.section, priority: d.priority, imageRef: d.imageRef, tags: d.tags, publishAt: d.publishAt }} value={social} onChange={setSocial} published={status === "Published"} />
          <Card title="SEO">
            <div className="grid gap-3">
              <Field label="SEO title" hint={`${d.seoTitle.length}/60`}><input className={inputCls} value={d.seoTitle} onChange={(e) => set({ seoTitle: e.target.value })} /></Field>
              <Field label="Meta description" hint={`${d.metaDescription.length}/155`}><textarea rows={2} className={inputCls} value={d.metaDescription} onChange={(e) => set({ metaDescription: e.target.value })} /></Field>
              <Field label="URL slug"><input className={cx(inputCls, "font-mono text-xs")} value={d.slug} onChange={(e) => set({ slug: e.target.value })} /></Field>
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
