import Link from "next/link";
import { getCurrentSession } from "@/lib/session";
import { Button } from "@/components/ui/button";

export default async function DashboardPage() {
  const session = await getCurrentSession();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Signed in as {session?.user?.name || session?.user?.email}
          </p>
        </div>
        <Button asChild>
          <Link href="/missings/new">Report Missing Person</Link>
        </Button>
      </div>

      <div className="rounded-xl border border-border p-6 bg-card">
        <p className="text-sm text-muted-foreground">
          Your reported cases, family groups, and recent sightings will appear
          here as Phase 2 workflows are built out.
        </p>
      </div>
    </div>
  );
}
