import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import DashboardClient from "@/components/dashboard/DashboardClient";
import { prisma } from "@/lib/prisma";
import { getCurrentSession, isModeratorOrAuthority } from "@/lib/session";

export default async function DashboardPage() {
  const session = await getCurrentSession();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const [families, sightings, isModerator] = await Promise.all([
    prisma.family.findMany({
      where: { createdById: session.user.id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        familyName: true,
        originRegion: true,
        originCity: true,
        _count: {
          select: { members: true },
        },
      },
    }),
    prisma.sighting.findMany({
      where: {
        missingPerson: {
          reporterId: session.user.id,
          deletedAt: null,
        },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: {
        id: true,
        missingPersonId: true,
        location: true,
        seenAt: true,
        status: true,
        description: true,
        reporterName: true,
        reporterPhone: true,
        photoUrl: true,
        missingPerson: {
          select: { fullName: true },
        },
      },
    }),
    isModeratorOrAuthority(session.user.id),
  ]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-medium tracking-[-0.02em] text-foreground">
            Dashboard
          </h1>
          <p className="text-muted-foreground text-sm">
            Signed in as {session.user.name || session.user.email}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isModerator && (
            <Button asChild variant="outline">
              <Link href="/admin">
                <ShieldCheck className="h-4 w-4" strokeWidth={1.5} />
                Moderation queue
              </Link>
            </Button>
          )}
          <Button asChild>
            <Link href="/missings/new">
              <Plus className="h-4 w-4" strokeWidth={1.5} />
              Report missing person
            </Link>
          </Button>
        </div>
      </div>

      <DashboardClient
        families={families.map((f) => ({
          id: f.id,
          familyName: f.familyName,
          originRegion: f.originRegion,
          originCity: f.originCity,
          memberCount: f._count.members,
        }))}
        recentSightings={sightings.map((s) => ({
          id: s.id,
          missingPersonId: s.missingPersonId,
          personName: s.missingPerson.fullName,
          location: s.location,
          seenAt: s.seenAt.toISOString(),
          status: s.status,
          description: s.description,
          reporterName: s.reporterName,
          reporterPhone: s.reporterPhone,
          photoUrl: s.photoUrl,
        }))}
      />
    </div>
  );
}
