import type { MissingStatus } from "@prisma/client";

export const ALLOWED_STATUS_TRANSITIONS: Record<
  MissingStatus,
  readonly MissingStatus[]
> = {
  PENDING_REVIEW: ["ACTIVE", "ARCHIVED"],
  ACTIVE: ["FOUND", "REUNITED", "CLOSED", "ARCHIVED"],
  FOUND: ["ACTIVE", "REUNITED", "CLOSED", "ARCHIVED"],
  REUNITED: ["CLOSED", "ARCHIVED"],
  CLOSED: ["ACTIVE", "ARCHIVED"],
  ARCHIVED: ["ACTIVE"],
};

export function isValidStatusTransition(
  from: MissingStatus,
  to: MissingStatus
): boolean {
  if (from === to) return true;
  return ALLOWED_STATUS_TRANSITIONS[from]?.includes(to) ?? false;
}

export function buildStatusTimestamps(
  nextStatus: MissingStatus,
  existing: { foundAt: Date | null; closedAt: Date | null }
) {
  const now = new Date();
  return {
    foundAt:
      (nextStatus === "FOUND" || nextStatus === "REUNITED") && !existing.foundAt
        ? now
        : existing.foundAt,
    closedAt:
      nextStatus === "CLOSED" && !existing.closedAt ? now : existing.closedAt,
  };
}
