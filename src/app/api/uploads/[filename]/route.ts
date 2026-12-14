import { NextRequest, NextResponse } from "next/server";
import { readUploadedImage } from "@/lib/storage";

type RouteContext = {
  params: Promise<{ filename: string }>;
};

export async function GET(_req: NextRequest, context: RouteContext) {
  const { filename } = await context.params;
  const result = await readUploadedImage(filename);

  if (!result) {
    return NextResponse.json({ error: "Image not found." }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(result.buffer), {
    status: 200,
    headers: {
      "Content-Type": result.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
