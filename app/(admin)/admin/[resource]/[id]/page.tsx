import { notFound } from "next/navigation";
import { ResourceDetail } from "@/components/admin/resource";
import { getResource } from "@/lib/store";

export default async function RecordPage({ params }: { params: Promise<{ resource: string; id: string }> }) {
  const { resource, id } = await params;
  if (!getResource(resource)) notFound();
  return <ResourceDetail rkey={resource} id={decodeURIComponent(id)} />;
}
