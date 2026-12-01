import { AutomationPanel } from "@/components/admin/panels";
import { PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Automation hub" };

export default function AutomationPage() {
  return (
    <div>
      <PageHeader title="Automation hub" phase="P2" ids="AUT-01 · AUT-02 · AUT-10 · AUT-11 · §68–§72">
        Native jobs run inside the CMS from launch; cross-system workflows run in self-hosted n8n behind zero-trust access, through a service account that cannot publish, spend or delete.
      </PageHeader>
      <AutomationPanel />
    </div>
  );
}
