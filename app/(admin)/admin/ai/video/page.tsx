import { Suspense } from "react";
import { VideoStudio } from "@/components/cms/studio";

export const metadata = { title: "Video Studio" };
export default function Page() {
  return (
    <Suspense>
      <VideoStudio />
    </Suspense>
  );
}
