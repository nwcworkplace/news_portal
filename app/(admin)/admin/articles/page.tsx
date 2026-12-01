import Link from "next/link";
import { ArticleTable } from "@/components/admin/panels";
import { PageHeader } from "@/components/admin/ui";
import { stories } from "@/lib/admin-data";

export default function ArticlesPage() {
  return (
    <div>
      <PageHeader title="Articles" phase="P1" ids="CMS-01 · CMS-08 · EWF-09">
        Every story in both editions with its workflow status. Correspondents see only their own district; editors see everything.
      </PageHeader>
      <Link href="/admin/articles/new" className="mb-4 inline-block rounded bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-ink">Write a story</Link>
      <ArticleTable items={stories} />
    </div>
  );
}
