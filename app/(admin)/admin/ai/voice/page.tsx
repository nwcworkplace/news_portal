import { Suspense } from "react";
import { VoiceStudio } from "@/components/cms/studio";

export const metadata = { title: "Voice Studio" };
export default function Page() {
  return (
    <Suspense>
      <VoiceStudio />
    </Suspense>
  );
}
