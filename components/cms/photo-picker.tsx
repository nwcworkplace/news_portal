"use client";

// Free photo picker for editors: searches Unsplash and Pexels (when their keys
// are on the server) plus the built-in library, and hands back the fields to
// save on the story (imageRef, imageAlt, imageCredit).
import { useEffect, useState } from "react";
import { findPhotos, photoFields, type PhotoHit, type PhotoSearch } from "@/lib/ai/client";
import type { Lang } from "@/lib/ai/config";
import { Icon } from "./icons";
import { Button, Drawer, Empty, Notice, Pill, Tabs, cx, inputCls } from "./ui";

export type PickedPhoto = ReturnType<typeof photoFields>;

const SOURCES = [
  { id: "all", label: "All free sources" },
  { id: "unsplash", label: "Unsplash" },
  { id: "pexels", label: "Pexels" },
  { id: "library", label: "Built-in library" },
];

export function PhotoPicker({ open, onClose, onPick, query = "", lang = "bn" }: { open: boolean; onClose: () => void; onPick: (p: PickedPhoto) => void; query?: string; lang?: Lang }) {
  const [q, setQ] = useState(query);
  const [source, setSource] = useState("all");
  const [res, setRes] = useState<PhotoSearch | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function run(term = q, src = source) {
    setBusy(true);
    setErr("");
    try {
      setRes(await findPhotos(term, { lang, source: src }));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Search failed.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!open) return;
    setQ(query);
    run(query, source);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- search again only when the drawer opens
  }, [open]);

  const hits = res?.results ?? [];
  return (
    <Drawer open={open} onClose={onClose} title="Free photos" wide>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); run(); }}>
        <label className="sr-only" htmlFor="photo-q">Search photos</label>
        <input id="photo-q" className={inputCls} value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. river erosion, cricket, vegetable market" />
        <Button type="submit" tone="primary" icon="Search" busy={busy}>Search</Button>
      </form>
      <div className="mt-3"><Tabs tabs={SOURCES.map((s) => ({ id: s.id, label: s.label }))} value={source} onChange={(id) => { setSource(id); run(q, id); }} /></div>
      {res?.note && <div className="mt-3"><Notice>{res.note}</Notice></div>}
      {(err || res?.errors.length) ? <div className="mt-3"><Notice tone="bad">{err || res?.errors.join(" ")}</Notice></div> : null}
      <p className="mt-3 text-xs text-slate-500">All results are free to use on the website (Unsplash License, Pexels License). The photographer credit is added to the caption automatically. Use photos as symbolic images only; never present them as pictures of the actual event.</p>
      {hits.length === 0 && !busy ? (
        <div className="mt-4"><Empty icon="Images" title="No photos found">Try a simpler word, in English: “flood”, “market”, “school”.</Empty></div>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {hits.map((h) => <Hit key={h.id} h={h} onPick={() => { onPick(photoFields(h)); onClose(); }} />)}
        </ul>
      )}
    </Drawer>
  );
}

function Hit({ h, onPick }: { h: PhotoHit; onPick: () => void }) {
  return (
    <li className="group overflow-hidden rounded-xl border border-slate-200 bg-white">
      <button type="button" onClick={onPick} className="block w-full text-left" aria-label={`Use photo: ${h.alt}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={h.thumb} alt="" loading="lazy" className="aspect-[3/2] w-full object-cover transition group-hover:opacity-90" />
        <span className="block p-2">
          <span className="line-clamp-1 text-xs font-medium text-slate-800">{h.alt}</span>
          <span className="mt-1 flex items-center justify-between gap-2">
            <span className="truncate text-[0.7rem] text-slate-500">{h.credit}</span>
            <Pill tone={h.source === "library" ? "neutral" : "info"}>{h.source}</Pill>
          </span>
        </span>
      </button>
      <a href={h.link} target="_blank" rel="noopener noreferrer" className={cx("flex items-center gap-1 border-t border-slate-100 px-2 py-1 text-[0.7rem] text-slate-500 hover:text-primary")}><Icon name="ExternalLink" size={11} />Source</a>
    </li>
  );
}
