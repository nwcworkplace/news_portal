import { WebsiteReport } from "@/components/cms/reports";

export const metadata = { title: "Daily report" };
export default function Page() {
  return <WebsiteReport kind="daily" />;
}
