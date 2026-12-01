import { Card, PageHeader, Table } from "@/components/admin/ui";

export default function SettingsPage() {
  return (
    <div>
      <PageHeader title="Site settings" phase="P1" ids="SITE-01">
        Restricted to Super Admin and IT Administrator, and every change is audited. Brand colours and fonts stay in code so contrast and Bangla rendering can&apos;t break.
      </PageHeader>
      <Card>
        <Table head={["Setting", "Value"]} rows={[
          ["Site name", "True News / ট্রু নিউজ"],
          ["Editions", "Bangla at / · English at /en"],
          ["Timezone", "Asia/Dhaka (UTC+6, no DST); stored in UTC"],
          ["Date formats", "Bangla numerals in the Bangla edition; Bangla calendar and Hijri in the header"],
          ["Default social image", "Brand card, 1200×630, ≤ 300 KB"],
          ["Analytics", "GA4 via Tag Manager, consent mode on"],
          ["Ads", "Google Ad Manager network ID (sample)"],
          ["Consent", "Certified CMP for EEA, UK and Switzerland visitors"],
          ["Maintenance mode", "Off"],
          ["Feature toggles", "Live blog (P2): off · Web push (P2): off · AI assist (P2): off"],
          ["Custom code injection", "Not available (security decision)"],
        ]} />
      </Card>
    </div>
  );
}
