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
      <div className="max-w-xl mx-auto my-12 px-4">
        <div className="p-6 rounded-xl border border-border bg-card text-center space-y-2">
          <h1 className="text-xl font-medium text-foreground">
            Moderator access required
          </h1>
          <p className="text-sm text-muted-foreground">
            This moderation queue is restricted to verified moderators,
            authorities, and administrators.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-1">
        <h1 className="text-3xl font-medium tracking-[-0.02em] text-foreground">
          Moderation & verification queue
        </h1>
        <p className="text-sm text-muted-foreground">
          Verify case authenticity, approve pending reports, and review
          community sighting leads
        </p>
      </div>

      <AdminQueueClient />
    </div>
  );
}
