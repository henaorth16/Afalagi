import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import {
  checkRateLimit,
  getClientIp,
  rateLimitExceededResponse,
} from "@/lib/rate-limit";
import { getCurrentSession } from "@/lib/session";
import { saveUploadedFile, UploadPurpose } from "@/lib/storage";

export async function POST(req: NextRequest) {
  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid multipart form data." },
      { status: 400 }
    );
  }

  const rawPurpose = formData.get("purpose");
  const purpose: UploadPurpose =
    rawPurpose === "evidence" ? "evidence" : "photo";

  const session = await getCurrentSession();

  // Case photos require authentication; sighting evidence allows anonymous tips with strict rate limits.
  if (purpose === "photo" && !session?.user?.id) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  const ip = getClientIp(req);
  const rateKey =
    purpose === "evidence"
      ? `upload:evidence:${session?.user?.id ?? ip}:${ip}`
      : `upload:photo:${session?.user?.id}:${ip}`;
  const maxRequests = purpose === "evidence" ? 5 : 20;

  const limit = checkRateLimit(rateKey, maxRequests, 15 * 60 * 1000);
  if (!limit.allowed) {
    return rateLimitExceededResponse(
      limit.retryAfterSeconds,
      "Upload limit reached. Please wait before uploading more files."
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "File is required." },
      { status: 400 }
    );
  }

  try {
    const saved = await saveUploadedFile(file, purpose);
    return NextResponse.json(saved, { status: 201 });
  } catch (error) {
    logger.warn("File upload rejected or failed", {
      route: "POST /api/uploads",
      purpose,
      reason: error instanceof Error ? error.message : "unknown",
    });
    const message =
      error instanceof Error ? error.message : "Failed to upload file.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
