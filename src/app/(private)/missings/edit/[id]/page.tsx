import { notFound, redirect } from "next/navigation";
import MissingPersonForm from "@/components/forms/MissingPersonForm";
import { prisma } from "@/lib/prisma";
import { canManageCase, getCurrentSession } from "@/lib/session";
import { MissingPersonFormValues } from "@/lib/validation-schemas";

export default async function EditMissingPersonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getCurrentSession();
  if (!session?.user) {
    redirect("/login");
  }

  const { id } = await params;
  const person = await prisma.missingPerson.findFirst({
    where: { id, deletedAt: null },
    include: {
      photos: {
        orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
      },
      familyContacts: {
        orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
        take: 1,
      },
    },
  });

  if (!person) {
    notFound();
  }

  const allowed = await canManageCase(session.user.id, person.reporterId);
  if (!allowed) {
    return (
      <div className="max-w-xl mx-auto my-12 px-4">
        <div className="p-6 rounded-xl border border-border bg-card text-center space-y-2">
          <h1 className="text-xl font-medium text-foreground">Access denied</h1>
          <p className="text-sm text-muted-foreground">
            You do not have permission to edit this missing-person record.
          </p>
        </div>
      </div>
    );
  }

  const primaryContact = person.familyContacts[0];

  const initialData: MissingPersonFormValues = {
    id: person.id,
    caseType: person.caseType,
    fullName: person.fullName,
    aliases: person.aliases.join(", "),
    gender: person.gender,
    dob: person.dob ? person.dob.toISOString().split("T")[0] : "",
    estimatedAge: person.estimatedAge?.toString() ?? "",
    lastSeenDate: person.lastSeenDate.toISOString().split("T")[0],
    lastSeenPlace: person.lastSeenPlace,
    lastSeenCity: person.lastSeenCity ?? "",
    lastSeenRegion: person.lastSeenRegion ?? "",
    lastSeenCountry: person.lastSeenCountry ?? "",
    clothing: person.clothing ?? "",
    physicalMarks: person.physicalMarks ?? "",
    description: person.description ?? "",
    reward: person.reward?.toString() ?? "",
    photoUrl: person.photoUrl ?? "",
    isVulnerable: person.isVulnerable,
    photos: person.photos.map((photo) => ({
      url: photo.url,
      caption: photo.caption ?? "",
      isPrimary: photo.isPrimary,
    })),
    familyContact: primaryContact
      ? {
          id: primaryContact.id,
          fullName: primaryContact.fullName,
          relationship: primaryContact.relationship,
          phone: primaryContact.phone,
          altPhone: primaryContact.altPhone ?? "",
          consentToPublish: primaryContact.consentToPublish,
        }
      : {
          fullName: "",
          relationship: "RELATIVE",
          phone: "",
          altPhone: "",
          consentToPublish: false,
        },
  };

  return (
    <div className="space-y-4">
      <MissingPersonForm initialData={initialData} />
    </div>
  );
}
