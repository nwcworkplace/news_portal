import type { MetadataRoute } from "next";
import { allDistricts, articlePath, articles, categories } from "@/lib/data";
import { href } from "@/lib/i18n";

const BASE = "https://truenews.press";

export default function sitemap(): MetadataRoute.Sitemap {
  const stories = articles.map((a) => ({ url: BASE + href(a.lang, articlePath(a)), lastModified: a.updated ?? a.published }));
  const sections = categories.flatMap((c) => [{ url: `${BASE}/category/${c.slug}` }, ...(c.inEnglish ? [{ url: `${BASE}/en/category/${c.slug}` }] : [])]);
  const districts = allDistricts.map((d) => ({ url: `${BASE}/country/${d.slug}` }));
  return [{ url: BASE }, { url: `${BASE}/en` }, ...sections, ...districts, ...stories];
}
