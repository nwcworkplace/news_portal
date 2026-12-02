"use client";

// Admin design kit: light slate surfaces, blue primary, green success.
import { useEffect, useState, type ReactNode } from "react";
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

export function Field({ label, children, hint, required }: { label: string; children: ReactNode; hint?: ReactNode; required?: boolean }) {
  return (
    <label className="grid gap-1.5 text-sm">
      <span className="font-medium text-slate-700">{label}{required && <span className="text-red-500"> *</span>}</span>
      {children}
      {hint && <span className="text-xs text-slate-500">{hint}</span>}
    </label>
  );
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

export function Drawer({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-[1px]" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={typeof title === "string" ? title : "Panel"} onClick={(e) => e.stopPropagation()} className={cx("flex h-full w-full flex-col bg-white shadow-2xl", wide ? "max-w-3xl" : "max-w-xl")}>
        <header className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><Icon name="X" size={18} /></button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto p-5">{children}</div>
      </div>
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
    <div className="pointer-events-none fixed bottom-4 right-4 z-[60] grid gap-2" aria-live="polite">
      {items.map((t) => <div key={t.id} className={cx("pointer-events-auto max-w-sm rounded-xl px-4 py-2.5 text-sm font-medium shadow-lg ring-1", t.tone === "bad" ? "bg-red-600 text-white ring-red-700" : t.tone === "warn" ? "bg-amber-500 text-white ring-amber-600" : "bg-slate-900 text-white ring-slate-800")}>{t.text}</div>)}
    </div>
  );
}

export const money = (n: number, cur = "৳") => `${cur}${Math.round(n).toLocaleString("en-IN")}`;
export const usd = (n: number) => `$${n < 1 ? n.toFixed(3) : n.toFixed(2)}`;
export const fmtDT = (v: unknown) => (v ? new Date(String(v)).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "—");
