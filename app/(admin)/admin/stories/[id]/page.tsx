import { StoryEditor } from "@/components/cms/editor";

export const metadata = { title: "Story editor" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <StoryEditor id={decodeURIComponent((await params).id)} />;
}
