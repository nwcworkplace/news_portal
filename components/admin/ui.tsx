import type { Phase } from "@/lib/admin-nav";
import { phaseName } from "@/lib/admin-nav";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

export function PhaseBadge({ phase, short = false }: { phase: Phase; short?: boolean }) {
  const tone = phase === "P1" ? "bg-brand text-white" : phase === "P2" ? "bg-ink text-white" : "bg-line text-muted";
  return (
    <span className={cx("inline-block whitespace-nowrap rounded px-1.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide", tone)} title={`${phase}: ${phaseName[phase]}`}>
      {short ? phase : phaseName[phase]}
    </span>
  );
}

export function PageHeader({ title, phase, ids, children }: { title: string; phase: Phase; ids?: string; children?: React.ReactNode }) {
  return (
    <header className="mb-6">
      <div className="flex flex-wrap items-center gap-2">
        <PhaseBadge phase={phase} />
        {ids && <span className="font-mono text-xs text-muted">{ids}</span>}
      </div>
      <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">{title}</h1>
      {children && <div className="mt-2 max-w-3xl text-muted">{children}</div>}
    </header>
  );
}

export function Card({ title, phase, children, className, action }: { title?: string; phase?: Phase; children: React.ReactNode; className?: string; action?: React.ReactNode }) {
  return (
    <section className={cx("min-w-0 rounded-lg border border-line bg-white p-4", className)}>
      {(title || action) && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold">{title}{phase && <PhaseBadge phase={phase} short />}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stat({ label, value, note, tone }: { label: string; value: string; note?: string; tone?: "warn" | "bad" | "good" }) {
  return (
    <div className="rounded-lg border border-line bg-white p-4">
      <div className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</div>
      <div className={cx("mt-1 font-display text-3xl font-bold tabular-nums", tone === "bad" && "text-brand", tone === "warn" && "text-amber-700", tone === "good" && "text-emerald-700")}>{value}</div>
      {note && <div className="mt-1 text-xs text-muted">{note}</div>}
    </div>
  );
}

const pillTone: Record<string, string> = {
  good: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  warn: "bg-amber-50 text-amber-900 ring-amber-200",
  bad: "bg-brand-soft text-brand-ink ring-red-200",
  info: "bg-sky-50 text-sky-900 ring-sky-200",
  neutral: "bg-wash text-ink ring-line",
};

export function Pill({ children, tone = "neutral" }: { children: React.ReactNode; tone?: keyof typeof pillTone }) {
  return <span className={cx("inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset", pillTone[tone])}>{children}</span>;
}

export function toneFor(s: string): keyof typeof pillTone {
  if (/fail|quarantin|overdue|escalat|revoked|held|legal review|rejected|bad|due soon|unpublish/i.test(s)) return "bad";
  if (/review|checking|waiting|pending|paused|revision|negotiation|second source|counsel|with legal|with editor/i.test(s)) return "warn";
  if (/success|published|active|resolved|clean|live|approved|done|on track|automatic|auto-renew|closed|corrected/i.test(s)) return "good";
  if (/scheduled|assigned|new|planned|booked|drafted/i.test(s)) return "info";
  return "neutral";
}

export function Table({ head, rows, className }: { head: string[]; rows: React.ReactNode[][]; className?: string }) {
  return (
    <div className={cx("overflow-x-auto", className)}>
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>{head.map((h) => <th key={h} className="whitespace-nowrap border-b border-line bg-wash px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-line last:border-0">
              {r.map((c, j) => <td key={j} className="px-3 py-2 align-top">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Bar({ value, max = 100, tone = "bg-brand" }: { value: number; max?: number; tone?: string }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-wash" role="img" aria-label={`${Math.round((value / max) * 100)}%`}>
      <div className={cx("h-full rounded-full", tone)} style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
    </div>
  );
}
