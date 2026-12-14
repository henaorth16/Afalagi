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
      <body className="min-h-screen flex items-center justify-center bg-white text-[#111827] p-6">
        <div className="max-w-md w-full rounded-xl border border-[#e5e7eb] bg-white p-6 text-center space-y-4">
          <h1 className="text-xl font-medium">Application error</h1>
          <p className="text-sm text-[#52525b]">
            An unexpected issue interrupted this request. Reload the page to
            continue.
          </p>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center justify-center rounded-lg bg-[#f97316] hover:bg-[#ea580c] text-white px-4 h-10 text-sm font-medium cursor-pointer transition-colors"
          >
            Reload
          </button>
        </div>
      </body>
    </html>
  );
}
