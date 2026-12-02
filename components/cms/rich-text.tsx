"use client";

// Rich-text editor for story bodies and site pages: headings, bold/italic/
// underline, lists, quotes, alignment, links, images, YouTube embeds, tables,
// rules, undo/redo, HTML source view and full screen. Output is cleaned with
// sanitizeHtml before it is saved or shown on the website.
import { useEffect, useRef, useState } from "react";
import { sanitizeHtml } from "@/lib/sanitize";
import { Icon } from "./icons";
import { askText, cx } from "./ui";

type Cmd = { label: string; run: () => void; icon?: string; text?: string };

function youtubeId(u: string) {
  const m = /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([\w-]{6,})/.exec(u);
  return m?.[1] ?? (/^[\w-]{11}$/.test(u.trim()) ? u.trim() : "");
}

export function RichText({ value, onChange, lang = "bn", minHeight = 360, placeholder = "" }: { value: string; onChange: (html: string) => void; lang?: "bn" | "en"; minHeight?: number; placeholder?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [source, setSource] = useState(false);
  const [full, setFull] = useState(false);
  const [words, setWords] = useState(0);
  const last = useRef("");

  useEffect(() => {
    // Only push outside changes into the editable area (typing would move the caret otherwise).
    if (ref.current && value !== last.current) {
      ref.current.innerHTML = value || "";
      last.current = value;
      setWords((ref.current.innerText || "").split(/\s+/).filter(Boolean).length);
    }
  }, [value, source]);

  const emit = () => {
    if (!ref.current) return;
    const html = ref.current.innerHTML;
    last.current = html;
    setWords((ref.current.innerText || "").split(/\s+/).filter(Boolean).length);
    onChange(html);
  };
  const exec = (c: string, v?: string) => {
    ref.current?.focus();
    document.execCommand(c, false, v);
    emit();
  };
  const insert = (html: string) => exec("insertHTML", html);
  /** Opens a pop-up to ask for something, then puts the caret back where it was before the pop-up. */
  const withCaret = async <T,>(ask: () => Promise<T | null>, then: (v: T) => void) => {
    const sel = window.getSelection();
    const saved = sel && sel.rangeCount && ref.current?.contains(sel.anchorNode) ? sel.getRangeAt(0).cloneRange() : null;
    const v = await ask();
    if (v === null || v === undefined || v === "") return;
    ref.current?.focus();
    if (saved) {
      const s2 = window.getSelection();
      s2?.removeAllRanges();
      s2?.addRange(saved);
    }
    then(v);
  };

  const cmds: (Cmd | "|")[] = [
    { label: "Undo", icon: "Undo2", run: () => exec("undo") },
    { label: "Redo", icon: "RotateCcw", run: () => exec("redo") },
    "|",
    { label: "Paragraph", text: "P", run: () => exec("formatBlock", "<p>") },
    { label: "Heading", text: "H2", run: () => exec("formatBlock", "<h2>") },
    { label: "Sub-heading", text: "H3", run: () => exec("formatBlock", "<h3>") },
    "|",
    { label: "Bold", text: "B", run: () => exec("bold") },
    { label: "Italic", text: "I", run: () => exec("italic") },
    { label: "Underline", text: "U", run: () => exec("underline") },
    { label: "Strike-through", text: "S", run: () => exec("strikeThrough") },
    "|",
    { label: "Bulleted list", icon: "ListTodo", run: () => exec("insertUnorderedList") },
    { label: "Numbered list", icon: "ListChecks", run: () => exec("insertOrderedList") },
    { label: "Quote", icon: "MessageCircle", run: () => exec("formatBlock", "<blockquote>") },
    { label: "Align left", text: "⇤", run: () => exec("justifyLeft") },
    { label: "Centre", text: "↔", run: () => exec("justifyCenter") },
    { label: "Align right", text: "⇥", run: () => exec("justifyRight") },
    "|",
    { label: "Link", icon: "Link", run: () => withCaret(() => askText("Link address", { placeholder: "https://…", ok: "Add link" }), (u) => exec("createLink", u)) },
    { label: "Remove link", icon: "Unplug", run: () => exec("unlink") },
    { label: "Image from a link", icon: "Image", run: () => withCaret(async () => { const u = await askText("Image address", { placeholder: "https://…", ok: "Next" }); if (!u) return null; const alt = (await askText("Describe the image", { message: "Shown to readers who cannot see it, and as the caption.", ok: "Insert image" })) ?? ""; return { u, alt }; }, ({ u, alt }) => insert(`<figure><img src="${u.replace(/"/g, "")}" alt="${alt.replace(/"/g, "")}"><figcaption>${alt.replace(/</g, "&lt;")}</figcaption></figure><p></p>`)) },
    { label: "YouTube video", icon: "MonitorPlay", run: () => withCaret(() => askText("YouTube link", { placeholder: "https://youtu.be/…", ok: "Insert video" }), (link) => { const id = youtubeId(link); if (id) insert(`<figure><iframe src="https://www.youtube-nocookie.com/embed/${id}" width="560" height="315" title="YouTube video" allowfullscreen></iframe></figure><p></p>`); }) },
    { label: "Table", icon: "Columns3", run: () => insert(`<table><thead><tr><th>Column</th><th>Column</th><th>Column</th></tr></thead><tbody>${"<tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr>".repeat(2)}</tbody></table><p></p>`) },
    { label: "Horizontal line", text: "—", run: () => exec("insertHorizontalRule") },
    { label: "Clear formatting", icon: "X", run: () => exec("removeFormat") },
  ];

  return (
    <div className={cx("overflow-hidden rounded-xl border border-slate-200 bg-white", full && "fixed inset-4 z-50 flex flex-col shadow-2xl")}>
      <div role="toolbar" aria-label="Formatting" className="flex flex-wrap items-center gap-0.5 border-b border-slate-100 bg-slate-50 px-1.5 py-1">
        {cmds.map((c, i) => c === "|" ? <span key={i} className="mx-1 h-5 w-px bg-slate-200" /> : (
          <button key={c.label} type="button" title={c.label} aria-label={c.label} disabled={source} onMouseDown={(e) => e.preventDefault()} onClick={c.run} className="grid h-8 min-w-8 place-items-center rounded-md px-1.5 text-sm font-semibold text-slate-700 hover:bg-white hover:shadow-sm disabled:opacity-40">
            {c.icon ? <Icon name={c.icon} size={15} /> : <span className={cx(c.text === "I" && "italic", c.text === "U" && "underline", c.text === "S" && "line-through")}>{c.text}</span>}
          </button>
        ))}
        <span className="ml-auto flex items-center gap-1">
          <span className="px-2 text-xs text-slate-500">{words} words</span>
          <button type="button" title="HTML source" aria-label="HTML source" aria-pressed={source} onClick={() => { if (source && ref.current) { /* leaving source view */ } setSource(!source); }} className={cx("grid h-8 w-8 place-items-center rounded-md hover:bg-white", source && "bg-white shadow-sm")}><Icon name="Code2" size={15} /></button>
          <button type="button" title="Full screen" aria-label="Full screen" aria-pressed={full} onClick={() => setFull(!full)} className="grid h-8 w-8 place-items-center rounded-md hover:bg-white"><Icon name={full ? "X" : "Monitor"} size={15} /></button>
        </span>
      </div>
      {source ? (
        <textarea aria-label="HTML source" className="w-full flex-1 p-3 font-mono text-xs outline-none" style={{ minHeight }} value={value} onChange={(e) => { last.current = ""; onChange(e.target.value); }} onBlur={(e) => onChange(sanitizeHtml(e.target.value))} />
      ) : (
        <div
          ref={ref}
          role="textbox"
          aria-multiline="true"
          aria-label="Story body"
          contentEditable
          suppressContentEditableWarning
          data-placeholder={placeholder}
          onInput={emit}
          onBlur={() => { if (ref.current) { const clean = sanitizeHtml(ref.current.innerHTML); if (clean !== ref.current.innerHTML) { ref.current.innerHTML = clean; } emit(); } }}
          onPaste={(e) => { const html = e.clipboardData.getData("text/html"); if (html) { e.preventDefault(); document.execCommand("insertHTML", false, sanitizeHtml(html)); emit(); } }}
          className={cx("rich-body flex-1 overflow-y-auto px-4 py-3 leading-7 outline-none empty:before:text-slate-400 empty:before:content-[attr(data-placeholder)]", lang === "bn" && "font-bn text-[1.02rem]")}
          style={{ minHeight }}
        />
      )}
    </div>
  );
}
