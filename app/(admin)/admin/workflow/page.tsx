import { WorkflowBoard } from "@/components/admin/panels";
import { Card, PageHeader, Table } from "@/components/admin/ui";
import { stories, workflowColumns } from "@/lib/admin-data";

export default function WorkflowPage() {
  return (
    <div>
      <PageHeader title="Approval workflow" phase="P1" ids="EWF-02 · EWF-04 · EWF-08">
        Stories move left to right. Fact checking and legal review are triggered by flags or story type, so routine stories stay fast. Use the arrows to try it.
      </PageHeader>
      <WorkflowBoard items={stories} columns={workflowColumns} />
      <Card title="Who can move a story" className="mt-6">
        <Table head={["Transition", "Allowed roles"]} rows={[
          ["Draft → Submitted", "Author (reporter, correspondent, contributor)"],
          ["Submitted → Under review", "Sub-editor, desk editor"],
          ["Under review → Fact checking", "Sub-editor (automatic for viral claims and fact checks)"],
          ["Under review → Legal review", "Automatic when a sensitivity flag is set"],
          ["→ Approved", "Shift-in-charge or Editor-in-Chief, with the publish checklist complete"],
          ["Approved → Published / Scheduled", "Shift-in-charge or Editor-in-Chief"],
          ["Breaking fast path", "Shift-in-charge: alert live in under 2 minutes, full edit within 30 minutes"],
          ["Published → Unpublished / Retracted", "Editor-in-Chief, with a reason code and legal hold"],
        ]} />
      </Card>
    </div>
  );
}
