import "../../globals.css";
import type { Metadata } from "next";
import { Shell } from "@/components/cms/shell";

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
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Inter:wght@400;500;600;700;800&family=Outfit:wght@300;800&family=IBM+Plex+Mono:wght@500;600&display=swap" />
      </head>
      <body className="bg-canvas font-sans antialiased">
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
