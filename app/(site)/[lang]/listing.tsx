import type { Article } from "@/lib/data";
import { AdSlot, StoryCard, cx, headFont } from "@/components/site/ui";
import { t, type Lang } from "@/lib/i18n";

/** Shared listing layout for category, district, author, tag and latest pages. */
export function Listing({ lang, title, intro, items, children }: { lang: Lang; title: string; intro?: string; items: Article[]; children?: React.ReactNode }) {
  const [first, ...rest] = items;
  return (
    <div className="py-6">
      <h1 className={cx("border-b-4 border-brand pb-2 text-3xl font-bold", headFont(lang))}>{title}</h1>
      {intro && <p className="mt-3 max-w-2xl text-muted">{intro}</p>}
      {children}
      {items.length === 0 ? (
        <p className="mt-8 rounded border border-dashed border-line p-6 text-muted">{t(lang).noResults}</p>
      ) : (
        <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_20rem]">
          <div>
            {first && <StoryCard a={first} variant="lead" />}
            <div className="mt-6">{rest.map((a) => <StoryCard key={a.id} a={a} variant="row" />)}</div>
            <nav aria-label="Pagination" className="mt-6 flex items-center justify-between text-sm text-muted">
              <span>1 / 1</span>
              <span>{lang === "bn" ? "আরও লোড করুন (পৃষ্ঠা ২ নেই)" : "Load more (no page 2)"}</span>
            </nav>
          </div>
          <aside className="grid content-start gap-6"><AdSlot lang={lang} size="300×250" className="h-[250px]" /></aside>
        </div>
      )}
    </div>
  );
}
