import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { prisma } from "@/lib/prisma";
import {
  checkRateLimit,
  getClientIp,
  rateLimitExceededResponse,
} from "@/lib/rate-limit";
import { canManageCase, getCurrentSession } from "@/lib/session";
import { sightingCreateSchema } from "@/lib/validation-schemas";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_req: NextRequest, context: RouteContext) {
  const { id } = await context.params;

  try {
    const [person, session] = await Promise.all([
      prisma.missingPerson.findFirst({
        where: { id, deletedAt: null },
        select: { id: true, reporterId: true },
      }),
      getCurrentSession(),
    ]);

    if (!person) {
      return NextResponse.json({ error: "Case not found." }, { status: 404 });
    }

    const canViewPrivate = session?.user?.id
      ? await canManageCase(session.user.id, person.reporterId)
      : false;

    const sightings = await prisma.sighting.findMany({
      where: {
        missingPersonId: id,
        ...(canViewPrivate ? {} : { status: "VERIFIED" }),
      },
      orderBy: { seenAt: "desc" },
      take: 30,
      select: {
        id: true,
        location: true,
        city: true,
        region: true,
        seenAt: true,
        description: true,
        photoUrl: true,
        status: true,
        createdAt: true,
        ...(canViewPrivate
          ? { reporterName: true, reporterPhone: true }
          : {}),
      },
    });

    return NextResponse.json({ data: sightings }, { status: 200 });
  } catch (error) {
    console.error("Error fetching sightings:", error);
    return NextResponse.json(
      { error: "Failed to fetch sightings." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const ip = getClientIp(req);
  const rateLimit = checkRateLimit(
    `sighting:${ip}:${id}`,
    5,
    15 * 60 * 1000
  );

  if (!rateLimit.allowed) {
    return rateLimitExceededResponse(
      rateLimit.retryAfterSeconds,
      "Too many sighting submissions. Please try again later."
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

  const parsed = sightingCreateSchema.safeParse(body);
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
    const [person, session] = await Promise.all([
      prisma.missingPerson.findFirst({
        where: { id, deletedAt: null, status: { not: "ARCHIVED" } },
        select: { id: true },
      }),
      getCurrentSession(),
    ]);

    if (!person) {
      return NextResponse.json({ error: "Case not found." }, { status: 404 });
    }

    const input = parsed.data;
    const created = await prisma.sighting.create({
      data: {
        missingPersonId: id,
        reporterId: session?.user?.id ?? null,
        location: input.location,
        city: input.city || null,
        region: input.region || null,
        seenAt: new Date(input.seenAt),
        description: input.description,
        photoUrl: input.photoUrl || null,
        reporterName: input.reporterName || null,
        reporterPhone: input.reporterPhone || null,
        status: "PENDING",
      },
      select: {
        id: true,
        location: true,
        city: true,
        region: true,
        seenAt: true,
        description: true,
        status: true,
        createdAt: true,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    logger.error("Error submitting sighting", error, {
      route: "POST /api/missing-persons/[id]/sightings",
      caseId: id,
    });
    return NextResponse.json(
      { error: "Failed to submit sighting." },
      { status: 500 }
    );
  }
}
