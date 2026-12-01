import { AutomationPanel } from "@/components/admin/panels";
import { PageHeader } from "@/components/admin/ui";
import { automations, runs } from "@/lib/admin-data";

export default function AutomationPage() {
  return (
    <div>
      <PageHeader title="Automation hub" phase="P2" ids="AUT-01 · AUT-02 (P1) · AUT-10 · AUT-11">
        Native jobs run inside the CMS from launch. Cross-system workflows run in self-hosted n8n from P2, behind zero-trust access, through a service account that can create drafts and tasks but cannot publish, spend or delete.
      </PageHeader>
      <AutomationPanel items={automations} runs={runs} />
    </div>
  );
}
