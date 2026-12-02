import { Suspense } from "react";
import { SiteSettings } from "@/components/cms/admin-pages";

export const metadata = { title: "Settings" };
export default function Page() {
  return (
    <Suspense>
      <SiteSettings />
    </Suspense>
  );
}
