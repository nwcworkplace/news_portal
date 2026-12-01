import { notFound } from "next/navigation";
import { Editor } from "@/components/admin/Editor";
import { PageHeader } from "@/components/admin/ui";
import { stories } from "@/lib/admin-data";
import { findById } from "@/lib/data";
import { editorDistricts, editorSections } from "../editor-data";

export default async function EditStory({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const a = findById(id);
  const s = stories.find((x) => x.id === id);
  if (!a && !s) notFound();
  const initial = a
    ? { id, edition: a.lang, section: a.section, type: a.type, shoulder: a.shoulder ?? "", title: a.title, summary: a.summary, body: a.body, district: a.district ?? "", byline: "নিজস্ব প্রতিবেদক / Staff Correspondent", tags: a.tags.join(", "), breaking: a.breaking }
    : { edition: s!.edition, section: "", type: "news", shoulder: "", title: s!.title, summary: "", body: [], district: "", byline: "নিজস্ব প্রতিবেদক / Staff Correspondent", tags: "" };
  return (
    <div>
      <PageHeader title={`Story #${id}`} phase="P1" ids="CMS-07 · CMS-08 · CMS-09">
        Revisions are kept for every save, the story is locked while you edit, and every status change is written to the audit log.
      </PageHeader>
      <Editor sections={editorSections} districts={editorDistricts} initial={initial} />
    </div>
  );
}
