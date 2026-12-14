import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { logger } from "@/lib/logger";
import { prisma } from "@/lib/prisma";
import {
  checkRateLimit,
  getClientIp,
  rateLimitExceededResponse,
} from "@/lib/rate-limit";
import { getCurrentSession } from "@/lib/session";
import {
  mapMissingPersonWriteData,
  missingPersonApiSchema,
  missingPersonQuerySchema,
} from "@/lib/validation-schemas";

export async function GET(req: NextRequest) {
  const rawParams = Object.fromEntries(req.nextUrl.searchParams.entries());
  const parsed = missingPersonQuerySchema.safeParse(rawParams);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid query parameters",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { q, status, caseType, gender, region, city, mine, page, limit } =
    parsed.data;
  const skip = (page - 1) * limit;

  let reporterIdFilter: string | undefined;
  if (mine === "true") {
    const session = await getCurrentSession();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }
    reporterIdFilter = session.user.id;
  }

  const where: Prisma.MissingPersonWhereInput = {
    deletedAt: null,
    ...(reporterIdFilter ? { reporterId: reporterIdFilter } : {}),
    status:
      status ??
      (reporterIdFilter
        ? { not: "ARCHIVED" }
        : { notIn: ["ARCHIVED", "PENDING_REVIEW"] }),
    ...(caseType ? { caseType } : {}),
    ...(gender ? { gender } : {}),
    ...(region
      ? { lastSeenRegion: { contains: region, mode: "insensitive" } }
      : {}),
    ...(city
      ? { lastSeenCity: { contains: city, mode: "insensitive" } }
      : {}),
    ...(q
      ? {
          OR: [
            { fullName: { contains: q, mode: "insensitive" } },
            { aliases: { has: q } },
            { lastSeenPlace: { contains: q, mode: "insensitive" } },
            { lastSeenCity: { contains: q, mode: "insensitive" } },
            { lastSeenRegion: { contains: q, mode: "insensitive" } },
            { caseNumber: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  try {
    const [records, total] = await Promise.all([
      prisma.missingPerson.findMany({
        where,
        orderBy: [{ isVulnerable: "desc" }, { createdAt: "desc" }],
        skip,
        take: limit,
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
          lastSeenDate: true,
          lastSeenPlace: true,
          lastSeenCity: true,
          lastSeenRegion: true,
          photoUrl: true,
          reward: true,
          rewardCurrency: true,
          createdAt: true,
          photos: {
            where: { isPrimary: true },
            take: 1,
            select: { id: true, url: true, caption: true },
          },
          _count: {
            select: { sightings: true },
          },
        },
      }),
      prisma.missingPerson.count({ where }),
    ]);

    return NextResponse.json(
      {
        data: records,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / limit)),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    logger.error("Error listing missing person records", error, {
      route: "GET /api/missing-persons",
    });
    return NextResponse.json(
      { error: "Failed to fetch missing person records" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 }
    );
  }

  const limit = checkRateLimit(
    `create-case:${session.user.id}:${getClientIp(req)}`,
    10,
    15 * 60 * 1000
  );
  if (!limit.allowed) {
    return rateLimitExceededResponse(
      limit.retryAfterSeconds,
      "Too many case submissions. Please try again later."
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body" },
      { status: 400 }
    );
  }

  const parsed = missingPersonApiSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { personData, photos, familyContact } = mapMissingPersonWriteData(
    parsed.data
  );

  try {
    const createdRecord = await prisma.$transaction(async (tx) => {
      const person = await tx.missingPerson.create({
        data: {
          ...personData,
          reporterId: session.user.id,
        },
      });

      if (photos.length > 0) {
        await tx.personPhoto.createMany({
          data: photos.map((photo) => ({
            ...photo,
            missingPersonId: person.id,
          })),
        });
      }

      if (familyContact) {
        await tx.familyContact.create({
          data: {
            fullName: familyContact.fullName,
            relationship: familyContact.relationship,
            phone: familyContact.phone,
            altPhone: familyContact.altPhone,
            consentToPublish: familyContact.consentToPublish,
            isPrimary: true,
            missingPersonId: person.id,
          },
        });
      }

      await tx.caseUpdate.create({
        data: {
          missingPersonId: person.id,
          actorId: session.user.id,
          previousStatus: null,
          newStatus: person.status,
          note: "Case created",
        },
      });

      return person;
    });

    return NextResponse.json(createdRecord, { status: 201 });
  } catch (error) {
    logger.error("Error creating missing person record", error, {
      route: "POST /api/missing-persons",
      userId: session.user.id,
    });
    return NextResponse.json(
      { error: "Failed to create missing person record" },
      { status: 500 }
    );
  }
}
