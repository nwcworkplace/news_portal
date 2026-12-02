import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ResourceList } from "@/components/cms/crud";
import { getResource, resources } from "@/lib/store";

export const dynamicParams = false;
export function generateStaticParams() {
  return resources.map((r) => ({ resource: r.key }));
}
export async function generateMetadata({ params }: { params: Promise<{ resource: string }> }) {
  const r = getResource((await params).resource);
  return { title: r?.label ?? "Not found" };
}

export default async function ResourcePage({ params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params;
  if (!getResource(resource)) notFound();
  return <Suspense><ResourceList rkey={resource} /></Suspense>;
}
