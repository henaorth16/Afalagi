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
            caseNumber: true,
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
  const leadCase = recentCases[0];
  const featuredCase = leadCase
    ? {
        id: leadCase.id,
        fullName: leadCase.fullName,
        caseNumber: leadCase.caseNumber,
        lastSeenPlace: leadCase.lastSeenPlace,
        lastSeenCity: leadCase.lastSeenCity,
        lastSeenDate: leadCase.lastSeenDate.toISOString(),
        coverPhoto: leadCase.photos[0]?.url || leadCase.photoUrl || null,
      }
    : null;

  return (
    <div>
      <Hero stats={stats} featuredCase={featuredCase} />
      <HowItWorks />

      {recentCases.length > 0 && (
        <section className="py-16 sm:py-20 bg-background border-b border-border">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-foreground">
                  Recent active cases
                </h2>
                <p className="text-sm text-muted-foreground">
                  Share verified details or submit a sighting if you recognize
                  someone below
                </p>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/missings">
                  View all cases
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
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
                    <Card className="h-full overflow-hidden py-0 gap-0 transition-colors duration-150 group-hover:border-primary/40">
                      <div className="h-52 w-full bg-secondary flex items-center justify-center overflow-hidden border-b border-border">
                        {cover ? (
                          <img
                            src={cover}
                            alt={person.fullName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <User
                            className="h-10 w-10 text-text-muted"
                            strokeWidth={1.5}
                          />
                        )}
                      </div>
                      <CardHeader className="p-5 pb-3 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex flex-wrap gap-1.5">
                            <CaseTypeBadge caseType={person.caseType} />
                            <CaseStatusBadge status={person.status} />
                            {person.isVulnerable && <VulnerableBadge />}
                          </div>
                          <span className="text-xs font-mono text-muted-foreground tabular-nums">
                            #{person.caseNumber.slice(-6)}
                          </span>
                        </div>
                        <h3 className="text-base font-medium text-foreground group-hover:text-primary transition-colors duration-150">
                          {person.fullName}
                        </h3>
                      </CardHeader>
                      <CardContent className="px-5 pb-5 space-y-2 text-xs text-muted-foreground">
                        <p className="flex items-center gap-2">
                          <MapPin
                            className="h-4 w-4 shrink-0 text-text-muted"
                            strokeWidth={1.5}
                          />
                          <span className="truncate">{location}</span>
                        </p>
                        <p className="flex items-center gap-2 tabular-nums">
                          <Calendar
                            className="h-4 w-4 shrink-0 text-text-muted"
                            strokeWidth={1.5}
                          />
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
