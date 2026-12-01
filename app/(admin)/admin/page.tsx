import Link from "next/link";
import { Card, PageHeader, Pill, Stat, Table, toneFor } from "@/components/admin/ui";
import { automations, compliance, leads, stories } from "@/lib/admin-data";

export default function Dashboard() {
  const pending = stories.filter((s) => ["Submitted", "Under review", "Fact checking", "Legal review"].includes(s.status));
  const failing = automations.filter((a) => a.status !== "Active" && a.level !== "—");
  return (
    <div>
      <PageHeader title="Newsroom dashboard" phase="P1" ids="ANL-03 · AUT-21 briefing in P2">
        What the shift-in-charge sees first: today&apos;s output, what is waiting for whom, and anything that needs attention. All figures are sample data.
      </PageHeader>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Stat label="Published today" value="46" note="31 বাংলা · 15 English" />
        <Stat label="Waiting for review" value={String(pending.length)} note="2 in legal review" tone="warn" />
        <Stat label="Scheduled" value="7" note="next at 18:00" />
        <Stat label="Breaking items live" value="1" note="banner expires in 1h 40m" tone="bad" />
        <Stat label="Automation success (24h)" value="99.6%" note="1 retry, 0 incidents" tone="good" />
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card title="Needs attention" className="xl:col-span-2">
          <ul className="grid gap-2 text-sm">
            <li className="flex flex-wrap items-center gap-2"><Pill tone="bad">Legal review</Pill>Investigation involving minors waits for counsel (due 16:00). <Link href="/admin/workflow" className="text-brand-ink hover:underline">Open board</Link></li>
            <li className="flex flex-wrap items-center gap-2"><Pill tone="bad">Overdue</Pill>Admissions FAQ assignment escalated to the senior editor. <Link href="/admin/assignments" className="text-brand-ink hover:underline">Assignments</Link></li>
            <li className="flex flex-wrap items-center gap-2"><Pill tone="warn">Complaint</Pill>Right-of-reply request TN-C-2026-0142, reply due in 46h. <Link href="/admin/complaints" className="text-brand-ink hover:underline">Complaints</Link></li>
            <li className="flex flex-wrap items-center gap-2"><Pill tone="warn">Compliance</Pill>{compliance[0].item} (due {compliance[0].due}). <Link href="/admin/compliance" className="text-brand-ink hover:underline">Calendar</Link></li>
            {failing.map((a) => <li key={a.id} className="flex flex-wrap items-center gap-2"><Pill tone="warn">Automation</Pill>{a.name} is {a.status.toLowerCase()}. <Link href="/admin/automation" className="text-brand-ink hover:underline">Automation hub</Link></li>)}
          </ul>
        </Card>
        <Card title="New leads" phase="P2">
          <ul className="grid gap-2 text-sm">
            {leads.slice(0, 4).map((l) => <li key={l.title}><span className="font-mono text-xs text-muted">{l.time} · {l.source}</span><br />{l.title}</li>)}
          </ul>
          <Link href="/admin/leads" className="mt-2 inline-block text-sm text-brand-ink hover:underline">Leads inbox →</Link>
        </Card>
      </div>
      <Card title="Waiting for review" className="mt-4">
        <Table head={["Story", "Desk", "Status", "Flags"]} rows={pending.map((s) => [
          <Link key="t" href={`/admin/articles/${s.id}`} className="font-medium hover:text-brand-ink" lang={s.edition}>{s.title}</Link>, s.desk,
          <Pill key="s" tone={toneFor(s.status)}>{s.status}</Pill>, s.flags.join(", ") || "—",
        ])} />
      </Card>
    </div>
  );
}
