import { PostList } from "@/components/cms/desk";

export const metadata = { title: "Photo stories" };
export default function Page() {
  return <PostList view="photo" />;
}
