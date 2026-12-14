"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { logger } from "@/lib/logger";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    logger.error("Unhandled route error", error, {
      digest: error.digest,
    });
  }, [error]);

  return (
    <div className="max-w-lg mx-auto my-16 p-6 rounded-2xl border border-border bg-card text-center space-y-4">
      <h2 className="text-xl font-semibold">Something went wrong</h2>
      <p className="text-sm text-muted-foreground">
        An unexpected error occurred while loading this page. Please try again.
      </p>
      <Button type="button" onClick={reset}>
        Try Again
      </Button>
    </div>
  );
}
