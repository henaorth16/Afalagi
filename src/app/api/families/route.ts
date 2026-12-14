import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession, isModeratorOrAuthority } from "@/lib/session";
import { familyCreateSchema } from "@/lib/validation-schemas";

export async function GET() {
  const session = await getCurrentSession();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  try {
    const elevated = await isModeratorOrAuthority(session.user.id);

    const families = await prisma.family.findMany({
      where: elevated ? {} : { createdById: session.user.id },
      orderBy: { createdAt: "desc" },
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
        contacts: {
          orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
        },
      },
    });

    return NextResponse.json({ data: families }, { status: 200 });
  } catch (error) {
    console.error("Error listing families:", error);
    return NextResponse.json(
      { error: "Failed to load families." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = familyCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const elevated = await isModeratorOrAuthority(session.user.id);

  try {
    const created = await prisma.$transaction(async (tx) => {
      const family = await tx.family.create({
        data: {
          familyName: input.familyName,
          originRegion: input.originRegion || null,
          originCity: input.originCity || null,
          currentLocation: input.currentLocation || null,
          primaryPhone: input.primaryPhone || null,
          secondaryPhone: input.secondaryPhone || null,
          email: input.email || null,
          preferredLanguage: input.preferredLanguage || null,
          notes: input.notes || null,
          createdById: session.user.id,
        },
      });

      if (input.memberIds.length > 0) {
        await tx.missingPerson.updateMany({
          where: {
            id: { in: input.memberIds },
            deletedAt: null,
            ...(elevated ? {} : { reporterId: session.user.id }),
          },
          data: { familyId: family.id },
        });
      }

      return tx.family.findUnique({
        where: { id: family.id },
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

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("Error creating family:", error);
    return NextResponse.json(
      { error: "Failed to create family group." },
      { status: 500 }
    );
  }
}
