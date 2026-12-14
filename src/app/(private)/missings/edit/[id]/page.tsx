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
  });

  if (!person) {
    notFound();
  }

  const allowed = await canManageCase(session.user.id, person.reporterId);
  if (!allowed) {
    return (
      <div className="max-w-xl mx-auto my-12 p-6 rounded-2xl border border-border bg-card text-center space-y-2">
        <h2 className="text-xl font-semibold">Access Denied</h2>
        <p className="text-sm text-muted-foreground">
          You do not have permission to edit this missing-person record.
        </p>
      </div>
    );
  }

  const initialData: MissingPersonFormValues = {
    id: person.id,
    fullName: person.fullName,
    gender: person.gender,
    dob: person.dob ? person.dob.toISOString().split("T")[0] : "",
    lastSeenDate: person.lastSeenDate.toISOString().split("T")[0],
    lastSeenPlace: person.lastSeenPlace,
    clothing: person.clothing ?? "",
    physicalMarks: person.physicalMarks ?? "",
    description: person.description ?? "",
    reward: person.reward?.toString() ?? "",
    photoUrl: person.photoUrl ?? "",
  };

  return (
    <div className="space-y-4">
      <MissingPersonForm initialData={initialData} />
    </div>
  );
}
