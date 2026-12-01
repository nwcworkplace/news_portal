import { Card, PageHeader, Table } from "@/components/admin/ui";
import { audit } from "@/lib/admin-data";

export default function AuditPage() {
  return (
    <div>
      <PageHeader title="Audit log" phase="P1" ids="SEC-06">
        Tamper-resistant record of logins, role changes and every create, edit, publish and unpublish, kept at least 2 years and copied off-platform. It is the evidence trail in a legal dispute.
      </PageHeader>
      <Card>
        <Table head={["Time (BST)", "Who", "Action", "Target", "IP"]} rows={audit.map((a) => [<span key="t" className="font-mono text-xs">{a.time}</span>, <span key="w" className="font-bn">{a.who}</span>, a.action, <span key="g" className="font-mono text-xs">{a.target}</span>, <span key="i" className="font-mono text-xs">{a.ip}</span>])} />
      </Card>
    </div>
  );
}
