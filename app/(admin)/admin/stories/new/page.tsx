import { Suspense } from "react";
import { StoryEditor } from "@/components/cms/editor";

export const metadata = { title: "New story" };
export default function Page() {
  return <Suspense><StoryEditor /></Suspense>;
}
