import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { ArrowLeft, MapPin, Phone, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import PrintPosterButton from "@/components/missings/PrintPosterButton";
import { prisma } from "@/lib/prisma";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function MissingPosterPage({ params }: PageProps) {
  const { id } = await params;

  const person = await prisma.missingPerson.findFirst({
    where: { id, deletedAt: null },
    include: {
      photos: {
        orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
        take: 1,
      },
      familyContacts: {
        where: { consentToPublish: true },
        orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
        take: 2,
      },
    },
  });

  if (!person) {
    notFound();
  }

  const baseUrl = (
    process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"
  ).replace(/\/$/, "");
  const liveUrl = `${baseUrl}/missings/${person.id}`;
  const qrDataUrl = await QRCode.toDataURL(liveUrl, {
    width: 180,
    margin: 1,
    color: { dark: "#111827", light: "#FFFFFF" },
  });

  const primaryPhoto = person.photos[0]?.url || person.photoUrl;
  const locationText = [
    person.lastSeenPlace,
    person.lastSeenCity,
    person.lastSeenRegion,
    person.lastSeenCountry,
  ]
    .filter(Boolean)
    .join(", ");

  const isFoundPerson = person.caseType === "FOUND_PERSON";

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 print:p-0 print:max-w-none">
      {/* Screen-only toolbar */}
      <div className="flex items-center justify-between gap-3 mb-6 print:hidden">
        <Button asChild variant="outline" size="sm">
          <Link href={`/missings/${person.id}`}>
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            Back to case
          </Link>
        </Button>
        <PrintPosterButton />
      </div>

      {/* Printable Poster Sheet */}
      <article className="bg-white text-[#111827] rounded-2xl border border-border overflow-hidden shadow-[0_1px_2px_rgba(17,24,39,0.05)] print:rounded-none print:border-0 print:shadow-none">
        <header
          className={`px-6 py-5 text-center text-white ${
            isFoundPerson ? "bg-emerald-700" : "bg-red-700"
          }`}
        >
          <p className="text-xs font-medium opacity-90 font-mono tabular-nums">
            Afalagi community alert · Case #{person.caseNumber.slice(-8)}
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.02em] mt-1">
            {isFoundPerson ? "Found person — seeking family" : "Missing person"}
          </h1>
          {person.isVulnerable && (
            <p className="text-xs font-medium mt-2 bg-black/25 inline-block px-3 py-1 rounded-md">
              High priority / vulnerable person
            </p>
          )}
        </header>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-6 items-start">
            <div className="sm:col-span-2 aspect-[4/5] rounded-xl border border-neutral-300 bg-neutral-100 overflow-hidden flex items-center justify-center">
              {primaryPhoto ? (
                <img
                  src={primaryPhoto}
                  alt={person.fullName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="h-14 w-14 text-neutral-400" strokeWidth={1.5} />
              )}
            </div>

            <div className="sm:col-span-3 space-y-4">
              <div>
                <h2 className="text-3xl font-medium tracking-[-0.015em] text-neutral-900">
                  {person.fullName}
                </h2>
                {person.aliases.length > 0 && (
                  <p className="text-sm text-neutral-600 mt-1">
                    Also known as {person.aliases.join(", ")}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm border-y border-neutral-200 py-3">
                <div>
                  <p className="text-xs text-neutral-500 font-medium">
                    Gender
                  </p>
                  <p className="font-medium">{person.gender}</p>
                </div>
                <div>
                  <p className="text-xs text-neutral-500 font-medium">
                    Age / DOB
                  </p>
                  <p className="font-medium tabular-nums">
                    {person.dob
                      ? new Date(person.dob).toLocaleDateString()
                      : person.estimatedAge !== null
                      ? `Est. ${person.estimatedAge} yrs`
                      : "Unknown"}
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-xs text-neutral-500 font-medium flex items-center gap-1 tabular-nums">
                    <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} />
                    Last seen ({new Date(person.lastSeenDate).toLocaleDateString()})
                  </p>
                  <p className="font-medium">{locationText}</p>
                </div>
              </div>

              {person.clothing && (
                <div className="text-sm">
                  <p className="text-xs text-neutral-500 font-medium">
                    Clothing
                  </p>
                  <p>{person.clothing}</p>
                </div>
              )}

              {person.physicalMarks && (
                <div className="text-sm">
                  <p className="text-xs text-neutral-500 font-medium">
                    Distinguishing marks
                  </p>
                  <p>{person.physicalMarks}</p>
                </div>
              )}

              {person.description && (
                <div className="text-sm">
                  <p className="text-xs text-neutral-500 font-medium">
                    Additional notes
                  </p>
                  <p>{person.description}</p>
                </div>
              )}

              {person.reward && (
                <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-medium text-amber-900 tabular-nums">
                  Reward offered: {person.reward.toString()}{" "}
                  {person.rewardCurrency}
                </div>
              )}
            </div>
          </div>

          <footer className="border-t border-neutral-200 pt-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1.5 text-sm">
              <p className="font-medium text-neutral-900 text-xs">
                Have you seen this person?
              </p>
              {person.familyContacts.length > 0 ? (
                person.familyContacts.map((contact) => (
                  <p
                    key={contact.id}
                    className="flex items-center gap-2 font-medium text-neutral-800 tabular-nums"
                  >
                    <Phone className="h-4 w-4 text-red-700" strokeWidth={1.5} />
                    {contact.fullName} ({contact.relationship}): {contact.phone}
                  </p>
                ))
              ) : (
                <p className="text-neutral-700">
                  Scan the QR code to submit a confidential sighting tip online
                  or contact local authorities.
                </p>
              )}
              <p className="text-xs text-neutral-500 font-mono break-all">
                {liveUrl}
              </p>
            </div>

            <div className="flex flex-col items-center shrink-0">
              <img
                src={qrDataUrl}
                alt={`QR code for ${person.fullName}`}
                className="h-28 w-28 border border-neutral-300 rounded-lg p-1 bg-white"
              />
              <span className="text-xs text-neutral-500 mt-1">
                Scan for live updates
              </span>
            </div>
          </footer>
        </div>
      </article>
    </div>
  );
}
