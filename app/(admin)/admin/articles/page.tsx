import { Suspense } from "react";
import { ResourceList } from "@/components/admin/resource";

export const metadata = { title: "Articles" };

export default function ArticlesPage() {
  return (
    <Suspense fallback={<p className="text-slate-400">Loading…</p>}>
      <ResourceList rkey="articles" />
    </Suspense>
  );
}
