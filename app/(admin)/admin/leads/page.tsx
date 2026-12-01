import { Card, PageHeader, Pill, Table, toneFor } from "@/components/admin/ui";
import { leads, submissions } from "@/lib/admin-data";

export default function LeadsPage() {
  return (
    <div>
      <PageHeader title="Leads & reader submissions" phase="P2" ids="AUT-13 · AUT-14 · AUT-15 · SUB-01 (P1)">
        Monitoring collects official notices and licensed feeds into a leads inbox. Leads never publish automatically: an editor decides. Reader tips arrive through the public form.
      </PageHeader>
      <Card title="Leads inbox" phase="P2">
        <Table head={["Time", "Source", "Lead", "Duplicates merged", "Desk", "Status"]} rows={leads.map((l) => [<span key="t" className="font-mono text-xs">{l.time}</span>, l.source, l.title, String(l.dupes), l.desk, <Pill key="s" tone={toneFor(l.status)}>{l.status}</Pill>])} />
        <p className="mt-3 text-xs text-muted">About 20 curated sources at the start: PID, key ministries, Bangladesh Bank, BMD warnings, education boards and licensed agencies. Scanned Bangla notices go through OCR with a person checking every name, number and date.</p>
      </Card>
      <Card title="Reader submissions (Send us news)" phase="P1" className="mt-4">
        <Table head={["Reference", "District", "Summary", "Files", "Malware scan", "Consent", "Status"]} rows={submissions.map((s) => [
          <span key="r" className="font-mono text-xs">{s.ref}</span>, s.district, s.summary, String(s.files),
          <Pill key="m" tone={toneFor(s.scan)}>{s.scan}</Pill>, s.consent ? "Yes" : <Pill key="c" tone="bad">Missing</Pill>, <Pill key="st" tone={toneFor(s.status)}>{s.status}</Pill>,
        ])} />
        <p className="mt-3 text-xs text-muted">Files land in private quarantine storage. Confidential tips never come through this form or any automation; they use a separate secure channel.</p>
      </Card>
    </div>
  );
}
