import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canManageCase, getCurrentSession } from "@/lib/session";
import { familyPatchSchema } from "@/lib/validation-schemas";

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

  const parsed = familyPatchSchema.safeParse(body);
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
    const family = await prisma.family.findUnique({
      where: { id },
      select: { id: true, createdById: true },
    });

    if (!family) {
      return NextResponse.json(
        { error: "Family group not found." },
        { status: 404 }
      );
    }

    const allowed = await canManageCase(session.user.id, family.createdById);
    if (!allowed) {
      return NextResponse.json(
        { error: "You do not have permission to modify this family group." },
        { status: 403 }
      );
    }

    const input = parsed.data;

    if (input.linkMemberId) {
      const targetCase = await prisma.missingPerson.findFirst({
        where: { id: input.linkMemberId, deletedAt: null },
        select: { id: true, reporterId: true },
      });

      if (!targetCase) {
        return NextResponse.json({ error: "Case not found." }, { status: 404 });
      }

      const canLink = await canManageCase(
        session.user.id,
        targetCase.reporterId
      );
      if (!canLink) {
        return NextResponse.json(
          { error: "You do not have permission to link that case." },
          { status: 403 }
        );
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (input.linkMemberId) {
        await tx.missingPerson.update({
          where: { id: input.linkMemberId },
          data: { familyId: id },
        });
      }

      if (input.unlinkMemberId) {
        await tx.missingPerson.updateMany({
          where: { id: input.unlinkMemberId, familyId: id },
          data: { familyId: null },
        });
      }

      return tx.family.update({
        where: { id },
        data: {
          ...(input.familyName !== undefined
            ? { familyName: input.familyName }
            : {}),
          ...(input.originRegion !== undefined
            ? { originRegion: input.originRegion || null }
            : {}),
          ...(input.originCity !== undefined
            ? { originCity: input.originCity || null }
            : {}),
          ...(input.currentLocation !== undefined
            ? { currentLocation: input.currentLocation || null }
            : {}),
          ...(input.primaryPhone !== undefined
            ? { primaryPhone: input.primaryPhone || null }
            : {}),
          ...(input.notes !== undefined ? { notes: input.notes || null } : {}),
        },
        include: {
          members: {
            where: { deletedAt: null },
            select: {
              id: true,
              caseNumber: true,
              fullName: true,
              caseType: true,
              status: true,
              lastSeenPlace: true,
            },
          },
          contacts: true,
        },
      });
    });

    return NextResponse.json(updated, { status: 200 });
  } catch (error) {
    console.error("Error updating family:", error);
    return NextResponse.json(
      { error: "Failed to update family group." },
      { status: 500 }
    );
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  const session = await getCurrentSession();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  const { id } = await context.params;

  try {
    const family = await prisma.family.findUnique({
      where: { id },
      select: { id: true, createdById: true },
    });

    if (!family) {
      return NextResponse.json(
        { error: "Family group not found." },
        { status: 404 }
      );
    }

    const allowed = await canManageCase(session.user.id, family.createdById);
    if (!allowed) {
      return NextResponse.json(
        { error: "You do not have permission to delete this family group." },
        { status: 403 }
      );
    }

    await prisma.family.delete({ where: { id } });

    return NextResponse.json(
      { message: "Family group deleted." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting family:", error);
    return NextResponse.json(
      { error: "Failed to delete family group." },
      { status: 500 }
    );
  }
}
