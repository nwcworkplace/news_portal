import { HomepageCuration } from "@/components/admin/panels";
import { PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Homepage & breaking" };

export default function HomepagePage() {
  return (
    <div>
      <PageHeader title="Homepage & breaking news" phase="P1" ids="CMS-06 · WEB-03 · WEB-10 · §1 §23">
        Slot-based curation per edition: pin a story or let the slot fill automatically. Breaking banners expire on their own, and emergency mode swaps in a lightweight layout.
      </PageHeader>
      <HomepageCuration />
    </div>
  );
}
