import type { Phase } from "@/lib/admin-nav";
import { phaseName } from "@/lib/admin-nav";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

export function PhaseBadge({ phase, short = false }: { phase: Phase; short?: boolean }) {
  const tone = phase === "P1" ? "bg-primary-soft text-primary-ink" : phase === "P2" ? "bg-violet-100 text-violet-700" : "bg-slate-200 text-slate-600";
  return (
    <span className={cx("inline-block whitespace-nowrap rounded-md px-1.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide", tone)} title={`${phase}: ${phaseName[phase]}`}>
      {short ? phase : phaseName[phase]}
    </span>
  );
}

export function PageHeader({ title, phase, ids, children, actions }: { title: string; phase: Phase; ids?: string; children?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <PhaseBadge phase={phase} />
          {ids && <span className="font-mono text-xs text-slate-400">{ids}</span>}
        </div>
        <h1 className="mt-1.5 text-[1.75rem] font-bold tracking-tight text-slate-900">{title}</h1>
        {children && <div className="mt-1 max-w-3xl text-[0.95rem] text-slate-500">{children}</div>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Card({ title, phase, children, className, action }: { title?: React.ReactNode; phase?: Phase; children: React.ReactNode; className?: string; action?: React.ReactNode }) {
  return (
    <section className={cx("min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]", className)}>
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-[1.05rem] font-semibold text-slate-900">{title}{phase && <PhaseBadge phase={phase} short />}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stat({ label, value, note, tone, icon }: { label: string; value: string; note?: string; tone?: "warn" | "bad" | "good"; icon?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex items-center justify-between text-xs font-medium text-slate-500">{label}{icon}</div>
      <div className={cx("mt-1.5 text-[1.7rem] font-bold tabular-nums tracking-tight text-slate-900", tone === "bad" && "text-red-600", tone === "warn" && "text-amber-600", tone === "good" && "text-emerald-600")}>{value}</div>
      {note && <div className="mt-0.5 text-xs text-slate-500">{note}</div>}
    </div>
  );
}

const pillTone = {
  good: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  warn: "bg-amber-50 text-amber-800 ring-amber-200",
  bad: "bg-red-50 text-red-700 ring-red-200",
  info: "bg-primary-soft/60 text-primary-ink ring-blue-200",
  neutral: "bg-slate-100 text-slate-700 ring-slate-200",
};
export type Tone = keyof typeof pillTone;

export function Pill({ children, tone = "neutral" }: { children: React.ReactNode; tone?: Tone }) {
  return <span className={cx("inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset", pillTone[tone])}>{children}</span>;
}

export function toneFor(s: string): Tone {
  if (/fail|quarantin|overdue|escalat|revoked|held|legal review|rejected|retracted|blocked|spam|flagged|due soon|unpublish|missed|error|expired|past due|suspended|deletion|duplicate|void|lost|absent|cancelled/i.test(s)) return "bad";
  if (/review|checking|waiting|pending|paused|revision|negotiation|second source|counsel|with legal|with editor|at risk|late|delayed|testing|requested|trial|expiring|appealed|awaiting|acknowledged|interview|screening|draft|prospect|contacted|proposal/i.test(s)) return "warn";
  if (/success|published|active|resolved|clean|live|approved|done|on track|automatic|auto-renew|closed|corrected|healthy|valid|paid|verified|subscribed|listed|present|won|hired|connected|fixed|sent|reimbursed|processed|official|finished|filed|received|open/i.test(s)) return "good";
  if (/scheduled|assigned|new|planned|booked|drafted|in progress|to do|applied|shortlisted|submitted|ordered|preliminary|offer|running/i.test(s)) return "info";
  return "neutral";
}

export function Table({ head, rows, className }: { head: string[]; rows: React.ReactNode[][]; className?: string }) {
  return (
    <div className={cx("overflow-x-auto", className)}>
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>{head.map((h) => <th key={h} className="whitespace-nowrap border-b border-slate-200 px-3 py-2.5 text-left text-xs font-semibold text-slate-500">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60">
              {r.map((c, j) => <td key={j} className="px-3 py-2.5 align-top text-slate-700">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Bar({ value, max = 100, tone = "bg-primary" }: { value: number; max?: number; tone?: string }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100" role="img" aria-label={`${Math.round((value / max) * 100)}%`}>
      <div className={cx("h-full rounded-full", tone)} style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
    </div>
  );
}

export const btn = {
  primary: "inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary-ink disabled:cursor-not-allowed disabled:opacity-40",
  secondary: "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40",
  danger: "inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40",
  ghost: "inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm text-slate-600 hover:bg-slate-100",
};

export const input = "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary-soft";
