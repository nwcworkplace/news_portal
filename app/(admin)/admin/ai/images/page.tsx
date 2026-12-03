import { Suspense } from "react";
import { ImageStudio } from "@/components/cms/studio";

export const metadata = { title: "Image Studio" };
export default function Page() {
  return (
    <Suspense>
      <ImageStudio />
    </Suspense>
  );
}
