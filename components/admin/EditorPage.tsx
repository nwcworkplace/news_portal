"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { allDistricts, categories, findById } from "@/lib/data";
import { useCollection } from "@/lib/store/client";
import { Editor, type EditorInitial } from "./Editor";
import { PageHeader } from "./ui";

const sections = categories.map((c) => ({ slug: c.slug, name: `${c.name.bn} / ${c.name.en}` }));
const districts = allDistricts.map((d) => ({ slug: d.slug, name: `${d.name.bn} / ${d.name.en}` }));

/** Story editor bound to the articles collection: every status change is saved. */
export function EditorPage({ id }: { id?: string }) {
  const { rows, create, update } = useCollection("articles");
  const router = useRouter();
  const rec = id ? rows?.find((r) => r.id === id) : undefined;
  const initial = useMemo<EditorInitial | null>(() => {
    if (!id) return { edition: "bn", section: "", type: "news", shoulder: "", title: "", summary: "", body: [], district: "", byline: "জেলা প্রতিনিধি / District Correspondent", tags: "" };
    if (!rec) return null;
    const site = findById(Number(String(rec.id).replace("art-", "")));
    return {
      id: Number(String(rec.id).replace(/\D/g, "")) || undefined, edition: (rec.edition as "bn" | "en") ?? "bn", section: String(rec.section ?? ""), type: String(rec.type ?? "news"),
      shoulder: site?.shoulder ?? "", title: String(rec.title ?? ""), summary: String(rec.summary ?? ""), body: (rec.body as string[]) ?? site?.body ?? [],
      district: String(rec.district ?? ""), byline: String(rec.author ?? ""), tags: site?.tags.join(", ") ?? "", breaking: rec.priority === "Breaking",
    };
  }, [id, rec]);

  if (id && rows === null) return <p className="text-slate-400">Loading…</p>;
  if (!initial) return <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center">This story no longer exists. <Link href="/admin/articles" className="text-primary-ink hover:underline">Back to articles</Link></p>;

  return (
    <div>
      <PageHeader title={id ? `Edit story` : "Write a story"} phase="P1" ids="CMS-02 · CMS-08 · EWF-02/03/04/08 · LNG-06">
        Switch &quot;Acting as&quot; to see which roles can approve or publish, tick a sensitivity flag to see the legal route, and watch the publish checklist. Every status change is saved to Articles and the audit log.
      </PageHeader>
      <Editor
        key={id ?? "new"}
        sections={sections}
        districts={districts}
        initial={initial}
        initialStatus={rec ? String(rec.status) : undefined}
        onPersist={async (status, values) => {
          if (rec) await update(rec.id, { ...values, status });
          else {
            const created = await create({ ...values, status, views: 0, premium: false });
            router.replace(`/admin/articles/${created.id}`);
          }
        }}
      />
    </div>
  );
}
