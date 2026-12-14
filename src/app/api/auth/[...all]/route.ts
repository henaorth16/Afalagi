import { NextRequest } from "next/server";
import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";
import {
  checkRateLimit,
  getClientIp,
  rateLimitExceededResponse,
} from "@/lib/rate-limit";

const handlers = toNextJsHandler(auth);

export const GET = handlers.GET;

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`auth:${ip}`, 20, 5 * 60 * 1000);
  if (!limit.allowed) {
    return rateLimitExceededResponse(
      limit.retryAfterSeconds,
      "Too many authentication attempts. Please wait a few minutes."
    );
  }

  return handlers.POST(req);
}
