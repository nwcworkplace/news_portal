import { Card, PageHeader, Pill, Table, toneFor } from "@/components/admin/ui";
import { compliance } from "@/lib/admin-data";

export default function CompliancePage() {
  return (
    <div>
      <PageHeader title="Compliance calendar" phase="P1" ids="AUT-03 · LEG-01 · LEG-02">
        Renewals and filings with named owners and automatic reminders. Real dates come from counsel and the accountant; these are samples.
      </PageHeader>
      <Card>
        <Table head={["Item", "Due", "Owner", "Status"]} rows={compliance.map((c) => [c.item, <span key="d" className="font-mono text-xs">{c.due}</span>, c.owner, <Pill key="s" tone={toneFor(c.status)}>{c.status}</Pill>])} />
      </Card>
    </div>
  );
}
