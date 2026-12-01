import { RoadmapExplorer } from "@/components/admin/panels";
import { PageHeader } from "@/components/admin/ui";
import plan from "@/lib/plan.json";

export default function RoadmapPage() {
  return (
    <div>
      <PageHeader title="Roadmap: every feature and automation" phase="P1" ids="docs/MVP_PLAN.md · docs/AUTOMATION_PLAN.md">
        All 67 feature modules and 72 automation areas with what ships at launch, in the following months, and later. Generated from the plan documents by <code>npm run plan:data</code>.
      </PageHeader>
      <RoadmapExplorer data={plan} />
    </div>
  );
}
