import { notFound } from "next/navigation";
import { RecordView } from "@/components/cms/crud";
import { getResource } from "@/lib/store";

export default async function RecordPage({ params }: { params: Promise<{ resource: string; id: string }> }) {
  const { resource, id } = await params;
  if (!getResource(resource)) notFound();
  return <RecordView rkey={resource} id={decodeURIComponent(id)} />;
}
