import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession, isModeratorOrAuthority } from "@/lib/session";

export async function GET() {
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

  try {
    const [cases, sightings] = await Promise.all([
      prisma.missingPerson.findMany({
        where: { deletedAt: null },
        orderBy: [
          { isVerified: "asc" },
          { isVulnerable: "desc" },
          { createdAt: "desc" },
        ],
        take: 40,
        select: {
          id: true,
          caseNumber: true,
          caseType: true,
          status: true,
          isVerified: true,
          isVulnerable: true,
          fullName: true,
          lastSeenPlace: true,
          lastSeenDate: true,
          createdAt: true,
          reporter: {
            select: { id: true, name: true, email: true },
          },
          _count: {
            select: { sightings: true },
          },
        },
      }),
      prisma.sighting.findMany({
        where: { status: "PENDING" },
        orderBy: { createdAt: "desc" },
        take: 40,
        select: {
          id: true,
          location: true,
          city: true,
          region: true,
          seenAt: true,
          description: true,
          photoUrl: true,
          reporterName: true,
          reporterPhone: true,
          status: true,
          createdAt: true,
          missingPerson: {
            select: { id: true, fullName: true, caseNumber: true },
          },
        },
      }),
    ]);

    return NextResponse.json({ cases, sightings }, { status: 200 });
  } catch (error) {
    console.error("Error loading moderation queue:", error);
    return NextResponse.json(
      { error: "Failed to load moderation queue." },
      { status: 500 }
    );
  }
}
