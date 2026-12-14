import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Edit,
  Eye,
  MapPin,
  Phone,
  Printer,
  ShieldAlert,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  CaseStatusBadge,
  CaseTypeBadge,
  VerifiedBadge,
  VulnerableBadge,
} from "@/components/missings/CaseStatusBadge";
import ShareCaseButton from "@/components/missings/ShareCaseButton";
import ReportSightingForm from "@/components/missings/ReportSightingForm";
import { prisma } from "@/lib/prisma";
import { canManageCase, getCurrentSession } from "@/lib/session";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const person = await prisma.missingPerson.findFirst({
    where: { id, deletedAt: null },
    select: {
      fullName: true,
      caseType: true,
      lastSeenPlace: true,
      lastSeenCity: true,
      lastSeenRegion: true,
      photoUrl: true,
      photos: {
        where: { isPrimary: true },
        take: 1,
        select: { url: true },
      },
    },
  });

  if (!person) {
    return { title: "Case Not Found" };
  }

  const location = [
    person.lastSeenPlace,
    person.lastSeenCity,
    person.lastSeenRegion,
  ]
    .filter(Boolean)
    .join(", ");

  const prefix =
    person.caseType === "FOUND_PERSON" ? "Found Person" : "Missing Person";
  const image = person.photos[0]?.url || person.photoUrl;

  return {
    title: `${person.fullName} (${prefix})`,
    description: `${prefix}: ${person.fullName}. Last seen at ${location}. Help share verified information on Afalagi.`,
    openGraph: {
      title: `${person.fullName} — ${prefix} | Afalagi`,
      description: `Last seen at ${location}.`,
      ...(image ? { images: [{ url: image }] } : {}),
    },
  };
}

export default async function MissingPersonDetailPage({ params }: PageProps) {
  const { id } = await params;

  const [person, session] = await Promise.all([
    prisma.missingPerson.findFirst({
      where: { id, deletedAt: null },
      include: {
        photos: {
          orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
        },
        familyContacts: {
          where: { consentToPublish: true },
          orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
        },
        sightings: {
          where: { status: "VERIFIED" },
          orderBy: { seenAt: "desc" },
          take: 15,
        },
        updates: {
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    }),
    getCurrentSession(),
  ]);

  if (!person) {
    notFound();
  }

  const canEdit = session?.user?.id
    ? await canManageCase(session.user.id, person.reporterId)
    : false;

  const gallery =
    person.photos.length > 0
      ? person.photos
      : person.photoUrl
      ? [{ id: "primary", url: person.photoUrl, caption: null, isPrimary: true }]
      : [];

  const fullLocation = [
    person.lastSeenPlace,
    person.lastSeenCity,
    person.lastSeenRegion,
    person.lastSeenCountry,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link href="/missings">
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            Back to directory
          </Link>
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          <Button asChild size="sm">
            <a href="#report-sighting">
              <Eye className="h-4 w-4" strokeWidth={1.5} />
              Report a sighting
            </a>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href={`/missings/${person.id}/poster`}>
              <Printer className="h-4 w-4" strokeWidth={1.5} />
              Print poster
            </Link>
          </Button>
          <ShareCaseButton title={`${person.fullName} — Afalagi`} />
          {canEdit && (
            <Button asChild size="sm" variant="secondary">
              <Link href={`/missings/edit/${person.id}`}>
                <Edit className="h-4 w-4" strokeWidth={1.5} />
                Edit case
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Main Header + Photos */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-3">
          <div className="aspect-[4/5] rounded-xl border border-border bg-secondary overflow-hidden flex items-center justify-center">
            {gallery[0]?.url ? (
              <img
                src={gallery[0].url}
                alt={person.fullName}
                className="h-full w-full object-cover"
              />
            ) : (
              <User
                className="h-14 w-14 text-text-muted"
                strokeWidth={1.5}
              />
            )}
          </div>

          {gallery.length > 1 && (
            <div className="grid grid-cols-3 gap-2">
              {gallery.slice(1).map((photo) => (
                <div
                  key={photo.id}
                  className="aspect-square rounded-lg border border-border overflow-hidden bg-secondary"
                >
                  <img
                    src={photo.url}
                    alt={photo.caption || person.fullName}
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <CaseTypeBadge caseType={person.caseType} />
              <CaseStatusBadge status={person.status} />
              {person.isVulnerable && <VulnerableBadge />}
              {person.isVerified && <VerifiedBadge />}
              <span className="text-xs text-muted-foreground font-mono tabular-nums">
                Case #{person.caseNumber}
              </span>
            </div>

            <h1 className="text-3xl font-medium tracking-[-0.02em] text-foreground">
              {person.fullName}
            </h1>
            {person.aliases.length > 0 && (
              <p className="text-sm text-muted-foreground">
                Also known as {person.aliases.join(", ")}
              </p>
            )}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Last seen and identifying details
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Gender</p>
                <p className="font-medium">{person.gender}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">
                  Date of birth / age
                </p>
                <p className="font-medium tabular-nums">
                  {person.dob
                    ? new Date(person.dob).toLocaleDateString()
                    : person.estimatedAge !== null
                    ? `Estimated ${person.estimatedAge} years`
                    : "Unknown"}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-text-muted" strokeWidth={1.5} />
                  Last seen date
                </p>
                <p className="font-medium tabular-nums">
                  {new Date(person.lastSeenDate).toLocaleDateString()}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-text-muted" strokeWidth={1.5} />
                  Last seen location
                </p>
                <p className="font-medium">{fullLocation}</p>
              </div>
              {person.clothing && (
                <div className="space-y-1 sm:col-span-2">
                  <p className="text-xs text-muted-foreground">Clothing</p>
                  <p>{person.clothing}</p>
                </div>
              )}
              {person.physicalMarks && (
                <div className="space-y-1 sm:col-span-2">
                  <p className="text-xs text-muted-foreground">
                    Physical marks
                  </p>
                  <p>{person.physicalMarks}</p>
                </div>
              )}
              {person.description && (
                <div className="space-y-1 sm:col-span-2">
                  <p className="text-xs text-muted-foreground">
                    Circumstances and notes
                  </p>
                  <p className="whitespace-pre-line">{person.description}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {person.reward && (
            <div className="rounded-xl border border-primary-border bg-primary-light px-4 py-3 flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">
                Offered reward for verified information
              </span>
              <span className="text-lg font-medium text-[#9a3412] tabular-nums">
                {person.reward.toString()} {person.rewardCurrency}
              </span>
            </div>
          )}

          {/* Consented Family Contacts */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                Family and contact information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {person.familyContacts.length > 0 ? (
                person.familyContacts.map((contact) => (
                  <div
                    key={contact.id}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-lg border border-border p-3"
                  >
                    <div>
                      <p className="font-medium">{contact.fullName}</p>
                      <p className="text-xs text-muted-foreground">
                        Relationship: {contact.relationship}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button asChild size="sm" variant="outline">
                        <a href={`tel:${contact.phone}`} className="tabular-nums">
                          <Phone className="h-4 w-4" strokeWidth={1.5} />
                          {contact.phone}
                        </a>
                      </Button>
                      {contact.altPhone && (
                        <Button asChild size="sm" variant="ghost">
                          <a href={`tel:${contact.altPhone}`} className="tabular-nums">
                            {contact.altPhone}
                          </a>
                        </Button>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex items-start gap-2 text-muted-foreground">
                  <ShieldAlert
                    className="h-4 w-4 shrink-0 mt-0.5 text-text-muted"
                    strokeWidth={1.5}
                  />
                  <p>
                    Family contact details are kept private for this case. If
                    you have verified information, coordinate through local
                    authorities or community moderators.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Verified Sightings & Case Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2 tabular-nums">
              <Eye className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
              Verified sightings ({person.sightings.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {person.sightings.length > 0 ? (
              person.sightings.map((sighting) => (
                <div
                  key={sighting.id}
                  className="rounded-lg border border-border p-3 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">{sighting.location}</span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {new Date(sighting.seenAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-muted-foreground">
                    {sighting.description}
                  </p>
                  {sighting.photoUrl && (
                    <a
                      href={sighting.photoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-block text-xs font-medium text-primary hover:underline pt-1"
                    >
                      View attached evidence
                    </a>
                  )}
                </div>
              ))
            ) : (
              <p className="text-muted-foreground">
                No verified sightings logged yet
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Case activity timeline</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {person.updates.length > 0 ? (
              person.updates.map((update) => (
                <div
                  key={update.id}
                  className="flex items-start justify-between gap-3 border-b border-border pb-3 last:border-b-0 last:pb-0"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <CaseStatusBadge status={update.newStatus} />
                    </div>
                    {update.note && (
                      <p className="text-muted-foreground">{update.note}</p>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0 tabular-nums">
                    {new Date(update.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground">No updates recorded yet</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Report a Sighting Form */}
      {person.status !== "ARCHIVED" && (
        <ReportSightingForm caseId={person.id} personName={person.fullName} />
      )}
    </div>
  );
}
