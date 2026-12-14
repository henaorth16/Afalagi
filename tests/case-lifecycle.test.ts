import { describe, expect, it } from "vitest";
import {
  buildStatusTimestamps,
  isValidStatusTransition,
} from "@/lib/case-lifecycle";

describe("case-lifecycle", () => {
  it("enforces allowed status transitions", () => {
    expect(isValidStatusTransition("PENDING_REVIEW", "ACTIVE")).toBe(true);
    expect(isValidStatusTransition("ACTIVE", "FOUND")).toBe(true);
    expect(isValidStatusTransition("FOUND", "REUNITED")).toBe(true);
    expect(isValidStatusTransition("REUNITED", "CLOSED")).toBe(true);

    expect(isValidStatusTransition("PENDING_REVIEW", "REUNITED")).toBe(false);
    expect(isValidStatusTransition("REUNITED", "FOUND")).toBe(false);
    expect(isValidStatusTransition("ARCHIVED", "CLOSED")).toBe(false);
  });

  it("sets foundAt and closedAt only once on transition", () => {
    const initial = buildStatusTimestamps("FOUND", {
      foundAt: null,
      closedAt: null,
    });
    expect(initial.foundAt).toBeInstanceOf(Date);
    expect(initial.closedAt).toBeNull();

    const preservedDate = new Date("2026-01-01T00:00:00Z");
    const closed = buildStatusTimestamps("CLOSED", {
      foundAt: preservedDate,
      closedAt: null,
    });
    expect(closed.foundAt).toBe(preservedDate);
    expect(closed.closedAt).toBeInstanceOf(Date);
  });
});
