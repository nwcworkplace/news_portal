import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse, type NextRequest } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Lets the admin upload finished videos straight from the browser to Vercel Blob
 * (no size limit from this server), so YouTube, Facebook and Instagram can fetch them.
 * Admin only (see middleware).
 */
export async function POST(req: NextRequest) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return NextResponse.json({ error: "Connect Vercel Blob (BLOB_READ_WRITE_TOKEN) to host videos." }, { status: 400 });
  const body = (await req.json()) as HandleUploadBody;
  try {
    const out = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname) => {
        if (!pathname.startsWith("videos/")) throw new Error("Uploads go to videos/ only.");
        return { allowedContentTypes: ["video/mp4", "video/webm", "image/jpeg", "image/png"], maximumSizeInBytes: 500 * 1024 * 1024, addRandomSuffix: true };
      },
      onUploadCompleted: async () => {},
    });
    return NextResponse.json(out);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Upload failed" }, { status: 400 });
  }
}
