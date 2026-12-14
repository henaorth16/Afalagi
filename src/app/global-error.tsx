"use client";

import { useEffect } from "react";
import { logger } from "@/lib/logger";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    logger.error("Unhandled global error", error, {
      digest: error.digest,
    });
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-screen flex items-center justify-center bg-white text-gray-900 p-6">
        <div className="max-w-md w-full rounded-xl border border-gray-200 bg-white p-6 text-center space-y-4">
          <h2 className="text-xl font-semibold">Application Error</h2>
          <p className="text-sm text-gray-600">
            We hit an unexpected issue. Please refresh or retry.
          </p>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center justify-center rounded-lg bg-orange-500 hover:bg-orange-600 text-white px-4 h-10 text-sm font-medium cursor-pointer"
          >
            Reload
          </button>
        </div>
      </body>
    </html>
  );
}
