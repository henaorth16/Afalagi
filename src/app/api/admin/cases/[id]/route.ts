import { NextRequest, NextResponse } from "next/server";
import { buildStatusTimestamps } from "@/lib/case-lifecycle";
import { prisma } from "@/lib/prisma";
import { getCurrentSession, isModeratorOrAuthority } from "@/lib/session";
import { adminCaseModerationSchema } from "@/lib/validation-schemas";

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

  const elevated = await isModeratorOrAuthority(session.user.id);
  if (!elevated) {
    return NextResponse.json(
      { error: "Moderator, authority, or admin access required." },
      { status: 403 }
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

  const parsed = adminCaseModerationSchema.safeParse(body);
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
        status: true,
        isVerified: true,
        foundAt: true,
        closedAt: true,
      },
    });

    if (!existing) {
      return NextResponse.json({ error: "Case not found." }, { status: 404 });
    }

    const { isVerified, status, note } = parsed.data;
    const nextStatus = status ?? existing.status;
    const timestamps = buildStatusTimestamps(nextStatus, existing);

    const updated = await prisma.$transaction(async (tx) => {
      const record = await tx.missingPerson.update({
        where: { id },
        data: {
          ...(isVerified !== undefined
            ? {
                isVerified,
                verifiedById: isVerified ? session.user.id : null,
              }
            : {}),
          ...(status !== undefined ? { status, ...timestamps } : {}),
        },
      });

      if (status !== undefined || isVerified !== undefined || note) {
        const auditNote =
          note ||
          [
            isVerified !== undefined
              ? isVerified
                ? "Case verified by moderator"
                : "Case verification removed"
              : null,
            status !== undefined && status !== existing.status
              ? `Status moderated from ${existing.status} to ${status}`
              : null,
          ]
            .filter(Boolean)
            .join("; ");

        if (auditNote) {
          await tx.caseUpdate.create({
            data: {
              missingPersonId: id,
              actorId: session.user.id,
              previousStatus: existing.status,
              newStatus: nextStatus,
              note: auditNote,
            },
          });
        }
      }

      return record;
    });

    return NextResponse.json(updated, { status: 200 });
  } catch (error) {
    console.error("Error moderating case:", error);
    return NextResponse.json(
      { error: "Failed to moderate case." },
      { status: 500 }
    );
  }
}
