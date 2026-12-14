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
    <div className="max-w-lg mx-auto my-16 px-4">
      <div className="p-6 rounded-xl border border-border bg-card text-center space-y-4">
        <h1 className="text-xl font-medium text-foreground">
          Unable to load this page
        </h1>
        <p className="text-sm text-muted-foreground">
          An unexpected error occurred while loading this view. Please try
          again.
        </p>
        <Button type="button" onClick={reset}>
          Try again
        </Button>
      </div>
    </div>
  );
}
