import { Card, PageHeader, Pill, Table, toneFor } from "@/components/admin/ui";
import { complaints, legalRequests } from "@/lib/admin-data";

export default function ComplaintsPage() {
  return (
    <div>
      <PageHeader title="Complaints & legal requests" phase="P1" ids="LEG-04 · LEG-10 · EWF-06 · AUT-23 (P2)">
        Every complaint gets a reference number and a response deadline (acknowledged within 48 hours). Government and court requests always go to counsel and are logged.
      </PageHeader>
      <Card title="Reader complaints">
        <Table head={["Reference", "Type", "Story", "Received", "Reply due", "Status"]} rows={complaints.map((c) => [<span key="r" className="font-mono text-xs">{c.ref}</span>, c.type, c.story, c.received, c.due, <Pill key="s" tone={toneFor(c.status)}>{c.status}</Pill>])} />
      </Card>
      <Card title="Government and legal requests" className="mt-4">
        <Table head={["Reference", "From", "Type", "Received", "Status", "Decision"]} rows={legalRequests.map((l) => [<span key="r" className="font-mono text-xs">{l.ref}</span>, l.from, l.type, l.received, <Pill key="s" tone={toneFor(l.status)}>{l.status}</Pill>, l.decision])} />
      </Card>
    </div>
  );
}
