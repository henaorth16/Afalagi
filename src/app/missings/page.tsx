import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import MissingDirectory from "@/components/missings/MissingDirectory";

export const metadata: Metadata = {
  title: "Missing & Found Directory",
  description:
    "Browse and search active missing-person and found-person cases across communities.",
};

export default function MissingsDirectoryPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-medium tracking-[-0.02em] text-foreground">
            Missing & found directory
          </h1>
          <p className="text-sm text-muted-foreground">
            Search active reports by name, alias, or last-seen location to help
            reunite families
          </p>
        </div>
        <Button asChild>
          <Link href="/missings/new">
            <Plus className="h-4 w-4" strokeWidth={1.5} />
            Report a case
          </Link>
        </Button>
      </div>

      <Suspense
        fallback={
          <div className="h-96 rounded-xl border border-border bg-secondary" />
        }
      >
        <MissingDirectory />
      </Suspense>
    </div>
  );
}
