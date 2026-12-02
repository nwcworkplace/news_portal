import { Suspense } from "react";
import { ReporterInbox } from "@/components/cms/inbox";

export const metadata = { title: "Reporter inbox" };
export default function Page() {
  return (
    <Suspense>
      <ReporterInbox />
    </Suspense>
  );
}
