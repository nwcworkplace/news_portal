import { notFound } from "next/navigation";
import { Card, PageHeader } from "@/components/admin/ui";

const modules: Record<string, { title: string; ids: string; trigger: string; scope: string[]; note: string }> = {
  "reader-accounts": { title: "Reader accounts & personalisation", ids: "USR-01 · USR-02 · AUT-36", trigger: "A membership or personalisation business case is approved.", scope: ["Email, phone OTP (local SMS gateway), Google sign-in", "Saved stories, history, followed districts and topics", "Data download and account deletion"], note: "Push alerts, newsletters and district alerts work without accounts, so this waits." },
  memberships: { title: "Memberships & payments", ids: "REV-07 · AUT-39", trigger: "A loyal audience and a signed payment-gateway agreement.", scope: ["bKash, Nagad, Rocket, SSLCommerz and cards", "Monthly and annual plans, ad-light experience", "VAT invoices (Mushak-6.3), refunds, reconciliation"], note: "Start merchant onboarding during P2 if memberships are planned." },
  comments: { title: "Comments & community", ids: "ENG-06 · AUT-37", trigger: "Moderation staff are hired.", scope: ["Pre-moderated comments", "Reporting, appeals and community guidelines", "Polls and quizzes"], note: "User comments carry legal liability; discussion stays on social platforms until then." },
  apps: { title: "Android & iOS apps", ids: "APP-01", trigger: "PWA installs and returning mobile readers justify the cost.", scope: ["Android first, then iOS", "Push, offline reading, audio and video", "Deep links and crash reporting"], note: "A PWA (P2) covers the early need." },
  "data-products": { title: "Elections, sports & market data", ids: "DAT-01…03 · AUT-44", trigger: "About 3 months before an election; about 6 weeks before a major series.", scope: ["Election results with preliminary vs official labels", "Licensed live cricket and football scores", "Authorised DSE/CSE market data"], note: "Every feed shows its source, last update and a fallback." },
  "back-office": { title: "Finance, HR & payroll", ids: "AUT-39 · AUT-40 · AUT-41", trigger: "Volumes outgrow manual work.", scope: ["Accounting software with Bangladesh VAT support", "HR and payroll service", "Approvals for payments, refunds and tax filings"], note: "Bought, not built, and connected through the automation hub." },
  expansion: { title: "E-paper, jobs, classifieds & events", ids: "BIZ-01 · AUT-48", trigger: "Each module needs its own business case.", scope: ["E-paper only if a print edition exists", "Jobs and classifieds need moderation and fraud checks", "Events with tickets and QR check-in"], note: "Expansion modules from the master list, Part P." },
};

export function generateStaticParams() {
  return Object.keys(modules).map((slug) => ({ slug }));
}

export default async function LaterModule({ params }: { params: Promise<{ slug: string }> }) {
  const m = modules[(await params).slug];
  if (!m) notFound();
  return (
    <div>
      <PageHeader title={m.title} phase="P3" ids={m.ids}>Not built in the template. This page records what the module covers and when it starts.</PageHeader>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Starts when"><p className="text-sm">{m.trigger}</p><p className="mt-2 text-sm text-muted">{m.note}</p></Card>
        <Card title="Scope"><ul className="list-disc pl-5 text-sm">{m.scope.map((s) => <li key={s}>{s}</li>)}</ul></Card>
      </div>
    </div>
  );
}
