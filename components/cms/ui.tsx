"use client";

// Admin design kit: light slate surfaces, blue primary, green success.
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Icon } from "./icons";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

export const inputCls = "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 disabled:bg-slate-50";

const BTN = {
  primary: "bg-primary text-white hover:bg-primary-ink shadow-sm",
  secondary: "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
  ghost: "text-slate-600 hover:bg-slate-100",
  danger: "bg-red-600 text-white hover:bg-red-700",
  success: "bg-mint text-white hover:bg-emerald-700",
  ai: "bg-gradient-to-r from-violet-600 to-primary text-white hover:opacity-95 shadow-sm",
};

export function Button({ children, tone = "secondary", icon, busy, className, size = "md", ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: keyof typeof BTN; icon?: string; busy?: boolean; size?: "sm" | "md" }) {
  return (
    <button
      type="button"
      {...rest}
      disabled={rest.disabled || busy}
      className={cx("inline-flex items-center justify-center gap-1.5 rounded-xl font-medium transition disabled:cursor-not-allowed disabled:opacity-50", size === "sm" ? "px-2.5 py-1.5 text-xs" : "px-3.5 py-2 text-sm", BTN[tone], className)}
    >
      {busy ? <Icon name="Loader2" size={15} className="animate-spin" /> : icon ? <Icon name={icon} size={15} /> : null}
      {children}
    </button>
  );
}

export function Card({ title, action, children, className, pad = true }: { title?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; pad?: boolean }) {
  return (
    <section className={cx("rounded-2xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,.04)]", className)}>
      {(title || action) && (
        <header className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
          <h2 className="text-[0.95rem] font-semibold text-slate-900">{title}</h2>
          {action}
        </header>
      )}
      <div className={pad ? "p-5" : ""}>{children}</div>
    </section>
  );
}

export function PageHeader({ title, sub, actions, icon }: { title: string; sub?: ReactNode; actions?: ReactNode; icon?: string }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="flex items-center gap-2.5 text-[1.6rem] font-bold tracking-tight text-slate-900">
          {icon && <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary-soft text-primary-ink"><Icon name={icon} size={19} /></span>}
          {title}
        </h1>
        {sub && <div className="mt-1 max-w-3xl text-sm text-slate-500">{sub}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export type Tone = "neutral" | "good" | "warn" | "bad" | "info" | "ai";
const TONE: Record<Tone, string> = {
  neutral: "bg-slate-100 text-slate-700", good: "bg-emerald-50 text-emerald-700 ring-emerald-600/15", warn: "bg-amber-50 text-amber-800 ring-amber-600/15",
  bad: "bg-red-50 text-red-700 ring-red-600/15", info: "bg-primary-soft text-primary-ink ring-primary/15", ai: "bg-violet-50 text-violet-700 ring-violet-600/15",
};
export function Pill({ children, tone = "neutral", className }: { children: ReactNode; tone?: Tone; className?: string }) {
  return <span className={cx("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ring-transparent", TONE[tone], className)}>{children}</span>;
}

export function toneFor(v: string): Tone {
  if (/^(Published|Live|Active|Approved|Succeeded|Verified|Paid|Passed|Valid|Resolved|Ready|Healthy|Official|Subscribed|Listed|Done|Completed|Open|Yes|true)$/i.test(v)) return "good";
  if (/(Pending|Draft|Review|Submitted|Scheduled|Trial|Waiting|Partial|Rendering|Script|Scenes|Narration|Preliminary|Due|Delayed|Paused|Held|New|In progress|Not checked)/i.test(v)) return "warn";
  if (/(Fail|Reject|Refus|Block|Flag|Spam|Overdue|Expired|Revoked|Cancel|Retract|Error|Suspend|Bounced|Unpublish|Past due|Escalat)/i.test(v)) return "bad";
  if (/(AI|Claude|ChatGPT|OpenAI|Sora|ElevenLabs)/.test(v)) return "ai";
  return "neutral";
}

export function Stat({ label, value, note, icon, tone }: { label: string; value: ReactNode; note?: ReactNode; icon?: string; tone?: Tone }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,.04)]">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[0.8rem] font-medium text-slate-500">{label}</p>
        {icon && <span className={cx("grid h-8 w-8 place-items-center rounded-lg", tone === "ai" ? "bg-violet-50 text-violet-600" : tone === "good" ? "bg-emerald-50 text-emerald-600" : tone === "bad" ? "bg-red-50 text-red-600" : tone === "warn" ? "bg-amber-50 text-amber-600" : "bg-primary-soft text-primary-ink")}><Icon name={icon} size={16} /></span>}
      </div>
      <p className="mt-1 text-[1.7rem] font-bold tracking-tight text-slate-900">{value}</p>
      {note && <p className="mt-0.5 text-xs text-slate-500">{note}</p>}
    </div>
  );
}

/**
 * A labelled form field. `action` (e.g. a "Generate with AI" button) sits on the label row, outside
 * the <label>, so clicking the label still focuses the input and the button is not its label.
 */
export function Field({ label, children, hint, required, action }: { label: string; children: ReactNode; hint?: ReactNode; required?: boolean; action?: ReactNode }) {
  const field = (
    <label className="grid gap-1.5 text-sm">
      <span className={cx("font-medium text-slate-700", !!action && "flex min-h-7 items-center pr-[10.5rem]")}><span>{label}{required && <span className="text-red-500"> *</span>}</span></span>
      {children}
      {hint && <span className="text-xs text-slate-500">{hint}</span>}
    </label>
  );
  if (!action) return field;
  return <div className="relative min-w-0">{field}<div className="absolute right-0 top-0">{action}</div></div>;
}

export function Bar({ value, max = 100, tone = "bg-primary", className }: { value: number; max?: number; tone?: string; className?: string }) {
  const pct = Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100));
  return <div className={cx("h-2 w-full overflow-hidden rounded-full bg-slate-100", className)}><div className={cx("h-full rounded-full", tone)} style={{ width: `${pct}%` }} /></div>;
}

export function Tabs({ tabs, value, onChange }: { tabs: { id: string; label: ReactNode }[]; value: string; onChange: (id: string) => void }) {
  return (
    <div role="tablist" className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
      {tabs.map((t) => (
        <button key={t.id} role="tab" type="button" aria-selected={value === t.id} onClick={() => onChange(t.id)} className={cx("rounded-lg px-3 py-1.5 text-sm font-medium", value === t.id ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900")}>{t.label}</button>
      ))}
    </div>
  );
}

/** Centered pop-up window (used for every dialog in the admin). `wide` gives a larger window. */
export function Drawer({ open, onClose, title, children, wide, footer }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; wide?: boolean; footer?: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    box.current?.focus();
    return () => {
      document.removeEventListener("keydown", k);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/45 p-4 backdrop-blur-[1px]" onClick={onClose}>
      <div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={titleId} onClick={(e) => e.stopPropagation()} className={cx("flex max-h-[90vh] w-full flex-col rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200 outline-none", wide ? "max-w-4xl" : "max-w-xl")}>
        <header className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <h2 id={titleId} className="text-lg font-semibold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><Icon name="X" size={18} /></button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto p-5">{children}</div>
        {footer && <footer className="flex flex-wrap justify-end gap-2 border-t border-slate-100 px-5 py-3">{footer}</footer>}
      </div>
    </div>
  );
}

/* ---------- in-app confirm and text dialogs (replace the browser's confirm() and prompt()) ---------- */
type Dlg =
  | { id: number; kind: "confirm"; title: string; message?: string; ok: string; danger: boolean; resolve: (v: boolean) => void }
  | { id: number; kind: "ask"; title: string; message?: string; placeholder?: string; initial: string; multiline: boolean; ok: string; resolve: (v: string | null) => void };
const dlgListeners = new Set<(d: Dlg) => void>();
const pushDlg = (d: Dlg) => {
  if (dlgListeners.size === 0) {
    // No host mounted (login screen): fall back to the browser's own dialogs.
    if (d.kind === "confirm") d.resolve(window.confirm(d.message ?? d.title));
    else d.resolve(window.prompt(d.title, d.initial));
    return;
  }
  dlgListeners.forEach((l) => l(d));
};
export function confirmBox(message: string, o: { title?: string; ok?: string; danger?: boolean } = {}): Promise<boolean> {
  return new Promise((resolve) => pushDlg({ id: Date.now() + Math.random(), kind: "confirm", title: o.title ?? message, message: o.title ? message : undefined, ok: o.ok ?? "Yes, continue", danger: o.danger ?? /delete|remove|reset|reject/i.test(message), resolve }));
}
export function askText(title: string, o: { message?: string; placeholder?: string; initial?: string; multiline?: boolean; ok?: string } = {}): Promise<string | null> {
  return new Promise((resolve) => pushDlg({ id: Date.now() + Math.random(), kind: "ask", title, message: o.message, placeholder: o.placeholder, initial: o.initial ?? "", multiline: !!o.multiline, ok: o.ok ?? "OK", resolve }));
}

export function DialogHost() {
  const [queue, setQueue] = useState<Dlg[]>([]);
  const [value, setValue] = useState("");
  useEffect(() => {
    const on = (d: Dlg) => setQueue((q) => [...q, d]);
    dlgListeners.add(on);
    return () => {
      dlgListeners.delete(on);
    };
  }, []);
  const d = queue[0];
  useEffect(() => setValue(d?.kind === "ask" ? d.initial : ""), [d?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const done = (v: boolean | string | null) => {
    if (!d) return;
    (d.resolve as (x: boolean | string | null) => void)(d.kind === "confirm" ? v === true : typeof v === "string" ? v : null);
    setQueue((q) => q.slice(1));
  };
  useEffect(() => {
    if (!d) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        done(d.kind === "confirm" ? false : null);
      }
    };
    document.addEventListener("keydown", k, true);
    return () => document.removeEventListener("keydown", k, true);
  });
  if (!d) return null;
  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-slate-900/50 p-4" onClick={() => done(d.kind === "confirm" ? false : null)}>
      <form
        role="dialog"
        aria-modal="true"
        aria-label={d.title}
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          done(d.kind === "confirm" ? true : value);
        }}
        className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl ring-1 ring-slate-200"
      >
        <h2 className="text-lg font-semibold">{d.title}</h2>
        {d.message && <p className="mt-1.5 whitespace-pre-line text-sm text-slate-600">{d.message}</p>}
        {d.kind === "ask" && (d.multiline
          ? <textarea autoFocus rows={4} aria-label={d.title} className={cx(inputCls, "mt-3")} value={value} placeholder={d.placeholder} onChange={(e) => setValue(e.target.value)} />
          : <input autoFocus aria-label={d.title} className={cx(inputCls, "mt-3")} value={value} placeholder={d.placeholder} onChange={(e) => setValue(e.target.value)} />)}
        <div className="mt-5 flex justify-end gap-2">
          <Button onClick={() => done(d.kind === "confirm" ? false : null)}>Cancel</Button>
          <button type="submit" autoFocus={d.kind === "confirm"} className={cx("inline-flex items-center justify-center rounded-xl px-3.5 py-2 text-sm font-medium text-white shadow-sm", d.kind === "confirm" && d.danger ? "bg-red-600 hover:bg-red-700" : "bg-primary hover:bg-primary-ink")}>{d.ok}</button>
        </div>
      </form>
    </div>
  );
}

export function Empty({ icon = "Inbox", title, children }: { icon?: string; title: string; children?: ReactNode }) {
  return (
    <div className="grid place-items-center rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-500"><Icon name={icon} size={22} /></span>
      <p className="mt-3 font-semibold text-slate-800">{title}</p>
      {children && <div className="mt-1 max-w-md text-sm text-slate-500">{children}</div>}
    </div>
  );
}

export function Notice({ tone = "info", children, icon }: { tone?: Tone; children: ReactNode; icon?: string }) {
  const ic = icon ?? (tone === "bad" ? "TriangleAlert" : tone === "good" ? "CircleCheck" : tone === "ai" ? "Sparkles" : "Info");
  return <div className={cx("flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-sm ring-1 ring-inset", TONE[tone])}><Icon name={ic} size={16} className="mt-0.5 shrink-0" /><div className="min-w-0">{children}</div></div>;
}

/* ---------- toasts ---------- */
type ToastT = { id: number; text: string; tone: Tone };
const listeners = new Set<(t: ToastT) => void>();
export function toast(text: string, tone: Tone = "good") {
  const t = { id: Date.now() + Math.random(), text, tone };
  listeners.forEach((l) => l(t));
}
export function Toaster() {
  const [items, setItems] = useState<ToastT[]>([]);
  useEffect(() => {
    const on = (t: ToastT) => {
      setItems((x) => [...x, t]);
      setTimeout(() => setItems((x) => x.filter((y) => y.id !== t.id)), 4200);
    };
    listeners.add(on);
    return () => {
      listeners.delete(on);
    };
  }, []);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[80] grid justify-items-center gap-2 px-4" aria-live="polite">
      {items.map((t) => <div key={t.id} className={cx("pointer-events-auto max-w-sm rounded-xl px-4 py-2.5 text-sm font-medium shadow-lg ring-1", t.tone === "bad" ? "bg-red-600 text-white ring-red-700" : t.tone === "warn" ? "bg-amber-500 text-white ring-amber-600" : "bg-slate-900 text-white ring-slate-800")}>{t.text}</div>)}
    </div>
  );
}

export const money = (n: number, cur = "৳") => `${cur}${Math.round(n).toLocaleString("en-IN")}`;
export const usd = (n: number) => `$${n < 1 ? n.toFixed(3) : n.toFixed(2)}`;
export const fmtDT = (v: unknown) => (v ? new Date(String(v)).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "—");
