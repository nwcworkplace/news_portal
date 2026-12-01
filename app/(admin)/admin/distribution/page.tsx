import { DistributionPanel } from "@/components/admin/panels";
import { PageHeader } from "@/components/admin/ui";
import { byLang } from "@/lib/data";

export default function DistributionPage() {
  return (
    <div>
      <PageHeader title="Distribution & alerts" phase="P2" ids="AUT-18 · ENG-01 · ENG-02 · ENG-03">
        Publish once, distribute everywhere: approved stories become channel-specific posts with tracking links. Social posts start at L3 (approved by the social editor), and every push alert is sent by a person.
      </PageHeader>
      <DistributionPanel titles={byLang("bn").filter((a) => a.type !== "sponsored").map((a) => a.title)} />
    </div>
  );
}
