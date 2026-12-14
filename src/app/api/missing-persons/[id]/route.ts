import { NextRequest, NextResponse } from "next/server";
import {
  buildStatusTimestamps,
  isValidStatusTransition,
} from "@/lib/case-lifecycle";
import { prisma } from "@/lib/prisma";
import { canManageCase, getCurrentSession } from "@/lib/session";
import {
  mapMissingPersonWriteData,
  missingPersonApiSchema,
  missingPersonStatusPatchSchema,
} from "@/lib/validation-schemas";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_req: NextRequest, context: RouteContext) {
  const { id } = await context.params;

  try {
    const record = await prisma.missingPerson.findFirst({
      where: { id, deletedAt: null },
      select: {
        id: true,
        caseNumber: true,
        caseType: true,
        status: true,
        isVerified: true,
        isVulnerable: true,
        fullName: true,
        aliases: true,
        gender: true,
        dob: true,
        estimatedAge: true,
        nationality: true,
        languages: true,
        heightCm: true,
        weightKg: true,
        eyeColor: true,
        hairColor: true,
        skinTone: true,
        clothing: true,
        physicalMarks: true,
        medicalConditions: true,
        description: true,
        lastSeenDate: true,
        lastSeenPlace: true,
        lastSeenCity: true,
        lastSeenRegion: true,
        lastSeenCountry: true,
        reward: true,
        rewardCurrency: true,
        photoUrl: true,
        foundAt: true,
        closedAt: true,
        createdAt: true,
        updatedAt: true,
        photos: {
          orderBy: [{ isPrimary: "desc" }, { createdAt: "desc" }],
          select: {
            id: true,
            url: true,
            caption: true,
            isPrimary: true,
            takenAt: true,
          },
        },
        familyContacts: {
          where: { consentToPublish: true },
          orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
          select: {
            id: true,
            fullName: true,
            relationship: true,
            phone: true,
            altPhone: true,
            isPrimary: true,
          },
        },
        sightings: {
          where: { status: "VERIFIED" },
          orderBy: { seenAt: "desc" },
          take: 20,
          select: {
            id: true,
            location: true,
            city: true,
            region: true,
            seenAt: true,
            description: true,
            photoUrl: true,
            createdAt: true,
          },
        },
        updates: {
          orderBy: { createdAt: "desc" },
          take: 10,
          select: {
            id: true,
            previousStatus: true,
            newStatus: true,
            note: true,
            createdAt: true,
          },
        },
      },
    });

    if (!record) {
      return NextResponse.json({ error: "Record not found." }, { status: 404 });
    }

    return NextResponse.json(record, { status: 200 });
  } catch (error) {
    console.error("Error fetching record:", error);
    return NextResponse.json(
      { error: "Failed to fetch missing person record." },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest, context: RouteContext) {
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

  const parsed = missingPersonApiSchema.safeParse(body);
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
        { error: "You do not have permission to update this record." },
        { status: 403 }
      );
    }

    const { personData, photos, familyContact } = mapMissingPersonWriteData(
      parsed.data
    );
    const now = new Date();
    const statusChanged = existing.status !== personData.status;

    const updatedRecord = await prisma.$transaction(async (tx) => {
      const updated = await tx.missingPerson.update({
        where: { id },
        data: {
          ...personData,
          foundAt:
            (personData.status === "FOUND" ||
              personData.status === "REUNITED") &&
            !existing.foundAt
              ? now
              : existing.foundAt,
          closedAt:
            personData.status === "CLOSED" && !existing.closedAt
              ? now
              : existing.closedAt,
        },
      });

      await tx.personPhoto.deleteMany({ where: { missingPersonId: id } });
      if (photos.length > 0) {
        await tx.personPhoto.createMany({
          data: photos.map((photo) => ({
            ...photo,
            missingPersonId: id,
          })),
        });
      }

      if (familyContact) {
        const existingPrimary = await tx.familyContact.findFirst({
          where: { missingPersonId: id, isPrimary: true },
          select: { id: true },
        });

        if (existingPrimary) {
          await tx.familyContact.update({
            where: { id: existingPrimary.id },
            data: {
              fullName: familyContact.fullName,
              relationship: familyContact.relationship,
              phone: familyContact.phone,
              altPhone: familyContact.altPhone,
              consentToPublish: familyContact.consentToPublish,
            },
          });
        } else {
          await tx.familyContact.create({
            data: {
              fullName: familyContact.fullName,
              relationship: familyContact.relationship,
              phone: familyContact.phone,
              altPhone: familyContact.altPhone,
              consentToPublish: familyContact.consentToPublish,
              isPrimary: true,
              missingPersonId: id,
            },
          });
        }
      }

      if (statusChanged) {
        await tx.caseUpdate.create({
          data: {
            missingPersonId: id,
            actorId: session.user.id,
            previousStatus: existing.status,
            newStatus: personData.status,
            note: `Status updated from ${existing.status} to ${personData.status}`,
          },
        });
      }

      return updated;
    });

    return NextResponse.json(updatedRecord, { status: 200 });
  } catch (error) {
    console.error("Error updating record:", error);
    return NextResponse.json(
      { error: "Failed to update missing person record." },
      { status: 500 }
    );
  }
}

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

  const parsed = missingPersonStatusPatchSchema.safeParse(body);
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
        { error: "You do not have permission to update this record." },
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

      await tx.caseUpdate.create({
        data: {
          missingPersonId: id,
          actorId: session.user.id,
          previousStatus: existing.status,
          newStatus: status,
          note:
            note ||
            `Status updated from ${existing.status} to ${status}`,
        },
      });

      return record;
    });

    return NextResponse.json(updated, { status: 200 });
  } catch (error) {
    console.error("Error updating status:", error);
    return NextResponse.json(
      { error: "Failed to update case status." },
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
    const existing = await prisma.missingPerson.findFirst({
      where: { id, deletedAt: null },
      select: { id: true, reporterId: true, status: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Record not found." }, { status: 404 });
    }

    const allowed = await canManageCase(session.user.id, existing.reporterId);
    if (!allowed) {
      return NextResponse.json(
        { error: "You do not have permission to delete this record." },
        { status: 403 }
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.missingPerson.update({
        where: { id },
        data: {
          deletedAt: new Date(),
          status: "ARCHIVED",
        },
      });

      await tx.caseUpdate.create({
        data: {
          missingPersonId: id,
          actorId: session.user.id,
          previousStatus: existing.status,
          newStatus: "ARCHIVED",
          note: "Case archived (soft deleted)",
        },
      });
    });

    return NextResponse.json(
      { message: "Record archived successfully." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting record:", error);
    return NextResponse.json(
      { error: "Failed to delete missing person record." },
      { status: 500 }
    );
  }
}
