import { PostList } from "@/components/cms/desk";

export const metadata = { title: "Draft list" };
export default function Page() {
  return <PostList view="drafts" />;
}
