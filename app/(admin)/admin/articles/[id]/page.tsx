import { EditorPage } from "@/components/admin/EditorPage";

export default async function EditStory({ params }: { params: Promise<{ id: string }> }) {
  return <EditorPage id={decodeURIComponent((await params).id)} />;
}
