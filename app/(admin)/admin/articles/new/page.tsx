import { Editor } from "@/components/admin/Editor";
import { PageHeader } from "@/components/admin/ui";
import { editorDistricts, editorSections } from "../editor-data";

export default function NewStory() {
  return (
    <div>
      <PageHeader title="Write a story" phase="P1" ids="CMS-02 · EWF-02/03/04/08 · LNG-06">
        Try the workflow: switch &quot;Acting as&quot; to see which roles can approve or publish, tick a sensitivity flag to see the legal route, and watch the publish checklist.
      </PageHeader>
      <Editor
        sections={editorSections}
        districts={editorDistricts}
        initial={{ edition: "bn", section: "", type: "news", shoulder: "", title: "", summary: "", body: [], district: "", byline: "জেলা প্রতিনিধি / District Correspondent", tags: "" }}
      />
    </div>
  );
}
