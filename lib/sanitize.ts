// Small allow-list HTML cleaner for story bodies and page text written in the
// admin's rich-text editor. Runs in the browser (DOMParser). Anything not on
// the list is unwrapped or dropped; scripts, styles and event handlers never
// survive; embeds are limited to YouTube and Facebook video players.

const TAGS = new Set(["P", "BR", "H2", "H3", "H4", "STRONG", "B", "EM", "I", "U", "S", "A", "UL", "OL", "LI", "BLOCKQUOTE", "FIGURE", "FIGCAPTION", "IMG", "IFRAME", "TABLE", "THEAD", "TBODY", "TR", "TH", "TD", "HR", "SPAN", "SUB", "SUP"]);
const DROP = new Set(["SCRIPT", "STYLE", "OBJECT", "EMBED", "LINK", "META", "FORM", "INPUT", "BUTTON", "TEXTAREA", "SELECT", "SVG", "MATH"]);
const ATTRS: Record<string, string[]> = { A: ["href", "target", "rel"], IMG: ["src", "alt", "width", "height"], IFRAME: ["src", "width", "height", "allowfullscreen", "title"], TD: ["colspan", "rowspan"], TH: ["colspan", "rowspan"], P: ["data-align"], H2: ["data-align"], H3: ["data-align"] };
const EMBED = /^https:\/\/(www\.)?(youtube-nocookie\.com|youtube\.com)\/embed\/[\w-]+|^https:\/\/www\.facebook\.com\/plugins\/video\.php/;

const safeUrl = (u: string, img = false) => {
  const v = u.trim();
  if (/^(https?:|mailto:|tel:|\/|#)/i.test(v)) return v;
  if (img && /^data:image\/(png|jpe?g|gif|webp);base64,/i.test(v)) return v;
  return "";
};

function clean(node: Node, doc: Document) {
  for (const child of [...node.childNodes]) {
    if (child.nodeType === 8) {
      child.remove();
      continue;
    }
    if (child.nodeType !== 1) continue;
    const el = child as HTMLElement;
    const tag = el.tagName;
    if (DROP.has(tag)) {
      el.remove();
      continue;
    }
    if (tag === "DIV") {
      // Editors often produce <div> lines: keep them as paragraphs.
      const p = doc.createElement("p");
      while (el.firstChild) p.appendChild(el.firstChild);
      el.replaceWith(p);
      clean(p, doc);
      continue;
    }
    if (!TAGS.has(tag)) {
      clean(el, doc);
      el.replaceWith(...el.childNodes);
      continue;
    }
    const keep = ATTRS[tag] ?? [];
    const align = el.style?.textAlign;
    for (const a of [...el.attributes]) if (!keep.includes(a.name)) el.removeAttribute(a.name);
    if (align && ["center", "right", "left"].includes(align) && keep.includes("data-align")) el.setAttribute("data-align", align);
    if (tag === "A") {
      const href = safeUrl(el.getAttribute("href") ?? "");
      if (!href) el.removeAttribute("href");
      else el.setAttribute("href", href);
      if (/^https?:/.test(href)) {
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
      }
    }
    if (tag === "IMG") {
      const src = safeUrl(el.getAttribute("src") ?? "", true);
      if (!src) {
        el.remove();
        continue;
      }
      el.setAttribute("src", src);
      el.setAttribute("loading", "lazy");
    }
    if (tag === "IFRAME") {
      const src = el.getAttribute("src") ?? "";
      if (!EMBED.test(src)) {
        el.remove();
        continue;
      }
      el.setAttribute("loading", "lazy");
      el.setAttribute("allowfullscreen", "");
    }
    clean(el, doc);
  }
}

export function sanitizeHtml(html: string): string {
  if (typeof window === "undefined" || !html) return "";
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, "text/html");
  clean(doc.body, doc);
  return doc.body.innerHTML;
}

/** Plain text paragraphs from editor HTML (for AI tools, search and summaries). */
export function htmlToParagraphs(html: string): string[] {
  if (typeof window === "undefined" || !html) return [];
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, "text/html");
  const blocks = doc.body.querySelectorAll("p, h2, h3, h4, li, blockquote, figcaption, td");
  const out = (blocks.length ? [...blocks] : [doc.body]).map((b) => (b.textContent ?? "").replace(/\s+/g, " ").trim()).filter(Boolean);
  return out;
}

export function paragraphsToHtml(paras: string[]) {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return paras.map((p) => `<p>${esc(p)}</p>`).join("");
}
