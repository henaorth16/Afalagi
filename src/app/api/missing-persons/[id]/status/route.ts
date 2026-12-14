import { NextRequest, NextResponse } from "next/server";
import {
  buildStatusTimestamps,
  isValidStatusTransition,
} from "@/lib/case-lifecycle";
import { prisma } from "@/lib/prisma";
import { canManageCase, getCurrentSession } from "@/lib/session";
import { caseStatusTransitionSchema } from "@/lib/validation-schemas";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(req: NextRequest, context: RouteContext) {
  const session = await getCurrentSession();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  const { id } = await context.params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = caseStatusTransitionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const existing = await prisma.missingPerson.findFirst({
      where: { id, deletedAt: null },
      select: {
        id: true,
        reporterId: true,
        status: true,
        foundAt: true,
        closedAt: true,
      },
    });

    if (!existing) {
      return NextResponse.json({ error: "Record not found." }, { status: 404 });
    }

    const allowed = await canManageCase(session.user.id, existing.reporterId);
    if (!allowed) {
      return NextResponse.json(
        { error: "You do not have permission to update this case." },
        { status: 403 }
      );
    }

    const { status, note } = parsed.data;
    if (!isValidStatusTransition(existing.status, status)) {
      return NextResponse.json(
        {
          error: `Invalid status transition from ${existing.status} to ${status}.`,
        },
        { status: 400 }
      );
    }

    const timestamps = buildStatusTimestamps(status, existing);

    const updated = await prisma.$transaction(async (tx) => {
      const record = await tx.missingPerson.update({
        where: { id },
        data: {
          status,
          ...timestamps,
        },
      });

      if (existing.status !== status || note) {
        await tx.caseUpdate.create({
          data: {
            missingPersonId: id,
            actorId: session.user.id,
            previousStatus: existing.status,
            newStatus: status,
            note: note || `Status updated from ${existing.status} to ${status}`,
          },
        });
      }

      return record;
    });

    return NextResponse.json(updated, { status: 200 });
  } catch (error) {
    console.error("Error updating case status:", error);
    return NextResponse.json(
      { error: "Failed to update case status." },
      { status: 500 }
    );
  }
}
