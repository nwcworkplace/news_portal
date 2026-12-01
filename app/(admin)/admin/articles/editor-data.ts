import { allDistricts, categories } from "@/lib/data";

export const editorSections = categories.map((c) => ({ slug: c.slug, name: `${c.name.bn} / ${c.name.en}` }));
export const editorDistricts = allDistricts.map((d) => ({ slug: d.slug, name: `${d.name.bn} / ${d.name.en}` }));
