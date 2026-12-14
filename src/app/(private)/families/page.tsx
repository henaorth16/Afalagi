import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import FamiliesClient from "@/components/families/FamiliesClient";

export default function FamiliesPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-medium tracking-[-0.02em] text-foreground">
            Family groups
          </h1>
          <p className="text-sm text-muted-foreground">
            Organize and link related missing or found person reports under a
            single household profile
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href="/dashboard">
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            Back to dashboard
          </Link>
        </Button>
      </div>

      <FamiliesClient />
    </div>
  );
}
