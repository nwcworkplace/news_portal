import { Card, PageHeader, Pill, Table, toneFor } from "@/components/admin/ui";
import { crmLeads } from "@/lib/admin-data";

export default function CrmPage() {
  return (
    <div>
      <PageHeader title="Advertiser CRM" phase="P2" ids="AUT-22 · AUT-42 (P3)">
        A hosted CRM connected through the automation hub: website enquiries become leads, the media kit goes out automatically, and owners get follow-up reminders.
      </PageHeader>
      <Card title="Pipeline">
        <Table head={["Company", "Stage", "Value", "Owner", "Next step"]} rows={crmLeads.map((l) => [l.company, <Pill key="s" tone={toneFor(l.stage)}>{l.stage}</Pill>, l.value, l.owner, l.next])} />
      </Card>
    </div>
  );
}
