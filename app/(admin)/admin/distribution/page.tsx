import { DistributionPanel } from "@/components/admin/panels";
import { PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Distribution hub" };

export default function DistributionPage() {
  return (
    <div>
      <PageHeader title="Distribution hub" phase="P2" ids="AUT-18 · ENG-01 · ENG-02 · §15 §16 §23">
        Publish once, distribute everywhere. Social posts wait for the social editor&apos;s approval, and every push alert is sent by a person after checking the preview.
      </PageHeader>
      <DistributionPanel />
    </div>
  );
}
