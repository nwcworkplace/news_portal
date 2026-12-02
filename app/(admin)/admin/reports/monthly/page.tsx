import { WebsiteReport } from "@/components/cms/reports";

export const metadata = { title: "Monthly report" };
export default function Page() {
  return <WebsiteReport kind="monthly" />;
}
