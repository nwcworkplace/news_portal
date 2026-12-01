import { Card, PageHeader, Pill } from "@/components/admin/ui";
import { byLang } from "@/lib/data";

const licences = ["Own photographer", "Own photographer", "Agency licence · expires 2027-03-31", "Reader submission · consent on file", "Own photographer", "Handout · credit required"];

export default function MediaPage() {
  const items = byLang("bn").slice(0, 12);
  return (
    <div>
      <PageHeader title="Media library" phase="P1" ids="CMS-05 · SEC-05 · LEG-08 · PLT-03">
        Every image has a caption, credit, alt text and licence. GPS and device data are stripped on upload; the photographer credit is kept. Images without usage rights cannot be published.
      </PageHeader>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((a, i) => (
          <Card key={a.id} className="p-0">
            <div className="aspect-[3/2] rounded-t-lg" style={{ background: `linear-gradient(135deg, ${a.tone[0]}, ${a.tone[1]})` }} />
            <div className="grid gap-1 p-3 text-sm">
              <div className="line-clamp-1 font-bn font-medium">{a.title}</div>
              <div className="text-xs text-muted">{a.caption}</div>
              <div className="text-xs">{licences[i % licences.length]}</div>
              <div className="mt-1 flex flex-wrap gap-1">
                <Pill tone="good">Alt text</Pill><Pill tone="good">EXIF stripped</Pill><Pill tone="info">AVIF · WebP · 1200px+</Pill>
                {i === 2 && <Pill tone="warn">Licence expires in 4 months</Pill>}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
