import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { resetRateLimits } from "@/lib/rate-limit";

const mockSession = vi.fn();
const mockCanManageCase = vi.fn();
const mockIsModerator = vi.fn();

const mockTx = {
  missingPerson: {
    create: vi.fn(),
    update: vi.fn(),
  },
  personPhoto: {
    createMany: vi.fn(),
    deleteMany: vi.fn(),
  },
  familyContact: {
    create: vi.fn(),
    findFirst: vi.fn(),
    update: vi.fn(),
  },
  caseUpdate: {
    create: vi.fn(),
  },
};

const mockPrisma = {
  missingPerson: {
    findFirst: vi.fn(),
    findMany: vi.fn(),
    count: vi.fn(),
  },
  sighting: {
    findMany: vi.fn(),
  },
  $transaction: vi.fn((cb: (tx: typeof mockTx) => Promise<unknown>) =>
    cb(mockTx)
  ),
};

vi.mock("@/lib/session", () => ({
  getCurrentSession: () => mockSession(),
  canManageCase: (...args: unknown[]) => mockCanManageCase(...args),
  isModeratorOrAuthority: (...args: unknown[]) => mockIsModerator(...args),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: mockPrisma,
}));

describe("API auth, ownership, and CRUD guards", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetRateLimits();
  });

  it("returns 401 when creating a case without authentication", async () => {
    mockSession.mockResolvedValueOnce(null);
    const { POST } = await import("@/app/api/missing-persons/route");

    const req = new NextRequest("http://localhost/api/missing-persons", {
      method: "POST",
      body: JSON.stringify({}),
    });
    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("returns 400 on invalid case payload when authenticated", async () => {
    mockSession.mockResolvedValueOnce({ user: { id: "user-1" } });
    const { POST } = await import("@/app/api/missing-persons/route");

    const req = new NextRequest("http://localhost/api/missing-persons", {
      method: "POST",
      body: JSON.stringify({ fullName: "A" }),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("creates case + initial CaseUpdate inside a transaction", async () => {
    mockSession.mockResolvedValueOnce({ user: { id: "user-1" } });
    mockTx.missingPerson.create.mockResolvedValueOnce({
      id: "case-1",
      status: "ACTIVE",
      fullName: "Selamawit Bekele",
    });

    const { POST } = await import("@/app/api/missing-persons/route");
    const req = new NextRequest("http://localhost/api/missing-persons", {
      method: "POST",
      body: JSON.stringify({
        caseType: "MISSING",
        fullName: "Selamawit Bekele",
        gender: "FEMALE",
        dob: "",
        lastSeenDate: "2026-12-10",
        lastSeenPlace: "Kazanchis",
        isVulnerable: false,
        photos: [],
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(201);
    expect(mockTx.missingPerson.create).toHaveBeenCalledTimes(1);
    expect(mockTx.caseUpdate.create).toHaveBeenCalledTimes(1);
  });

  it("returns 403 when a non-owner attempts to delete a case", async () => {
    mockSession.mockResolvedValueOnce({ user: { id: "user-2" } });
    mockPrisma.missingPerson.findFirst.mockResolvedValueOnce({
      id: "case-1",
      reporterId: "user-1",
      status: "ACTIVE",
    });
    mockCanManageCase.mockResolvedValueOnce(false);

    const { DELETE } = await import("@/app/api/missing-persons/[id]/route");
    const req = new NextRequest("http://localhost/api/missing-persons/case-1", {
      method: "DELETE",
    });
    const res = await DELETE(req, { params: Promise.resolve({ id: "case-1" }) });
    expect(res.status).toBe(403);
  });

  it("blocks invalid status transitions with 400", async () => {
    mockSession.mockResolvedValueOnce({ user: { id: "user-1" } });
    mockPrisma.missingPerson.findFirst.mockResolvedValueOnce({
      id: "case-1",
      reporterId: "user-1",
      status: "REUNITED",
      foundAt: new Date(),
      closedAt: null,
    });
    mockCanManageCase.mockResolvedValueOnce(true);

    const { PATCH } = await import(
      "@/app/api/missing-persons/[id]/status/route"
    );
    const req = new NextRequest(
      "http://localhost/api/missing-persons/case-1/status",
      {
        method: "PATCH",
        body: JSON.stringify({ status: "FOUND" }),
      }
    );

    const res = await PATCH(req, { params: Promise.resolve({ id: "case-1" }) });
    expect(res.status).toBe(400);
  });

  it("denies admin moderation queue to regular users with 403", async () => {
    mockSession.mockResolvedValueOnce({ user: { id: "user-1" } });
    mockIsModerator.mockResolvedValueOnce(false);

    const { GET } = await import("@/app/api/admin/queue/route");
    const res = await GET();
    expect(res.status).toBe(403);
  });
});
