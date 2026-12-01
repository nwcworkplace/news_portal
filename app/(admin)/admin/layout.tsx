import "../../globals.css";
import type { Metadata } from "next";
import { Sidebar } from "@/components/admin/Sidebar";

export const metadata: Metadata = {
  title: { default: "Newsroom | True News", template: "%s | True News Newsroom" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=Outfit:wght@300;600;700;800&family=IBM+Plex+Mono:wght@500;600&display=swap"
        />
      </head>
      <body className="bg-wash font-sans">
        <div className="min-h-screen lg:grid lg:grid-cols-[16.5rem_1fr]">
          <Sidebar />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-white px-4 py-2 text-sm lg:px-6">
              <span className="flex items-center gap-2">
                <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">Template · sample data</span>
                <span className="text-muted">cms.truenews.press · behind zero-trust access</span>
              </span>
              <span className="flex items-center gap-3 text-muted">
                <span>Shift-in-charge (sample)</span>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-800">MFA verified</span>
              </span>
            </div>
            <main className="p-4 lg:p-6">{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}
