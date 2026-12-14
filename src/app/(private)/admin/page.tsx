import { redirect } from "next/navigation";
import AdminQueueClient from "@/components/admin/AdminQueueClient";
import { getCurrentSession, isModeratorOrAuthority } from "@/lib/session";

export default async function AdminModerationPage() {
  const session = await getCurrentSession();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const allowed = await isModeratorOrAuthority(session.user.id);
  if (!allowed) {
    return (
      <div className="max-w-xl mx-auto my-12 p-6 rounded-2xl border border-border bg-card text-center space-y-2">
        <h1 className="text-xl font-semibold">Moderator Access Required</h1>
        <p className="text-sm text-muted-foreground">
          This moderation queue is restricted to verified moderators,
          authorities, and administrators.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Moderation & Verification Queue
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Verify case authenticity, approve pending reports, and review
          community sighting leads.
        </p>
      </div>

      <AdminQueueClient />
    </div>
  );
}
