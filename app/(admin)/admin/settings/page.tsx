import { SettingsPanel } from "@/components/admin/extra";
import { PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <div>
      <PageHeader title="Settings" phase="P1" ids="SITE-01 · §37">
        Site configuration, restricted to Super Admin and IT Administrator, with every change audited. Brand colours and fonts stay in code so contrast and Bangla rendering cannot break.
      </PageHeader>
      <SettingsPanel />
    </div>
  );
}
