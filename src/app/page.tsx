import Link from "next/link";
import { ArrowRight, Calendar, MapPin, User } from "lucide-react";
import Features from "@/components/landing/Features";
import Hero from "@/components/landing/Hero";
import HowItWorks from "@/components/landing/HowItWorks";
import Footer from "@/components/layout/Footer";
import {
  CaseStatusBadge,
  CaseTypeBadge,
  VulnerableBadge,
} from "@/components/missings/CaseStatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

async function getLandingData() {
  try {
    const [activeCount, reunitedCount, sightingsCount, recentCases] =
      await Promise.all([
        prisma.missingPerson.count({
          where: { deletedAt: null, status: "ACTIVE" },
        }),
        prisma.missingPerson.count({
          where: {
            deletedAt: null,
            status: { in: ["FOUND", "REUNITED"] },
          },
        }),
        prisma.sighting.count(),
        prisma.missingPerson.findMany({
          where: { deletedAt: null, status: "ACTIVE" },
          orderBy: [{ isVulnerable: "desc" }, { createdAt: "desc" }],
          take: 3,
          select: {
            id: true,
            fullName: true,
            caseType: true,
            status: true,
            isVulnerable: true,
            lastSeenPlace: true,
            lastSeenCity: true,
            lastSeenDate: true,
            photoUrl: true,
            photos: {
              where: { isPrimary: true },
              take: 1,
              select: { url: true },
            },
          },
        }),
      ]);

    return {
      stats: { activeCount, reunitedCount, sightingsCount },
      recentCases,
    };
  } catch {
    return {
      stats: { activeCount: 0, reunitedCount: 0, sightingsCount: 0 },
      recentCases: [],
    };
  }
}

export default async function HomePage() {
  const { stats, recentCases } = await getLandingData();

  return (
    <div>
      <Hero stats={stats} />
      <HowItWorks />

      {recentCases.length > 0 && (
        <section className="py-14 bg-background border-b border-border">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-foreground">
                  Recent Active Cases
                </h2>
                <p className="text-sm text-muted-foreground">
                  Share verified details or submit a sighting if you recognize
                  someone below.
                </p>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/missings">
                  View All Cases
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {recentCases.map((person) => {
                const cover = person.photos[0]?.url || person.photoUrl;
                const location = [person.lastSeenPlace, person.lastSeenCity]
                  .filter(Boolean)
                  .join(", ");

                return (
                  <Link
                    key={person.id}
                    href={`/missings/${person.id}`}
                    className="group"
                  >
                    <Card className="h-full overflow-hidden py-0 gap-0 transition-colors group-hover:border-primary-border">
                      <div className="h-48 w-full bg-secondary flex items-center justify-center overflow-hidden">
                        {cover ? (
                          <img
                            src={cover}
                            alt={person.fullName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <User className="h-12 w-12 text-text-muted" />
                        )}
                      </div>
                      <CardHeader className="p-4 pb-2 space-y-1.5">
                        <div className="flex flex-wrap gap-1.5">
                          <CaseTypeBadge caseType={person.caseType} />
                          <CaseStatusBadge status={person.status} />
                          {person.isVulnerable && <VulnerableBadge />}
                        </div>
                        <h3 className="text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                          {person.fullName}
                        </h3>
                      </CardHeader>
                      <CardContent className="px-4 pb-4 space-y-1.5 text-xs text-muted-foreground">
                        <p className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{location}</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            Last seen{" "}
                            {new Date(person.lastSeenDate).toLocaleDateString()}
                          </span>
                        </p>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <Features />
      <Footer />
    </div>
  );
}
