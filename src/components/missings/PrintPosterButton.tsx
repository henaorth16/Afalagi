"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PrintPosterButton() {
  return (
    <Button type="button" size="sm" onClick={() => window.print()}>
      <Printer className="h-4 w-4" strokeWidth={1.5} />
      Print / Save PDF
    </Button>
  );
}
