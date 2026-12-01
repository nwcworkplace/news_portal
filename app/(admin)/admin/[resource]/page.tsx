import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ResourceList } from "@/components/admin/resource";
import { getResource, resources } from "@/lib/store";

type P = { params: Promise<{ resource: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return resources.filter((r) => r.key !== "articles").map((r) => ({ resource: r.key }));
}
export async function generateMetadata({ params }: P): Promise<Metadata> {
  return { title: getResource((await params).resource)?.label };
}

export default async function ResourcePage({ params }: P) {
  const { resource } = await params;
  if (!getResource(resource)) notFound();
  return (
    <Suspense fallback={<p className="text-slate-400">Loading…</p>}>
      <ResourceList rkey={resource} />
    </Suspense>
  );
}
