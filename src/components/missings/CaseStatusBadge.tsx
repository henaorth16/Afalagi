import { AlertTriangle, CheckCircle2, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const STATUS_STYLES: Record<string, { label: string; className: string }> = {
  PENDING_REVIEW: {
    label: "Pending Review",
    className: "border-amber-500/40 bg-amber-500/15 text-amber-300",
  },
  ACTIVE: {
    label: "Active",
    className: "border-orange-500/40 bg-orange-500/15 text-orange-300",
  },
  FOUND: {
    label: "Found",
    className: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
  },
  REUNITED: {
    label: "Reunited",
    className: "border-green-500/40 bg-green-500/15 text-green-300",
  },
  CLOSED: {
    label: "Closed",
    className: "border-border bg-muted text-muted-foreground",
  },
  ARCHIVED: {
    label: "Archived",
    className: "border-border bg-muted text-muted-foreground",
  },
};

export function CaseStatusBadge({ status }: { status: string }) {
  const config = STATUS_STYLES[status] ?? {
    label: status,
    className: "border-border bg-muted text-muted-foreground",
  };
  return (
    <Badge variant="outline" className={config.className}>
      {status === "REUNITED" && <CheckCircle2 className="h-3 w-3" />}
      {config.label}
    </Badge>
  );
}

export function CaseTypeBadge({ caseType }: { caseType: string }) {
  return (
    <Badge variant="secondary">
      {caseType === "FOUND_PERSON" ? "Found Person" : "Missing Person"}
    </Badge>
  );
}

export function VulnerableBadge() {
  return (
    <Badge
      variant="outline"
      className="border-red-500/40 bg-red-500/15 text-red-300"
    >
      <AlertTriangle className="h-3 w-3" />
      Priority
    </Badge>
  );
}

export function VerifiedBadge() {
  return (
    <Badge
      variant="outline"
      className="border-blue-500/40 bg-blue-500/15 text-blue-300"
    >
      <ShieldCheck className="h-3 w-3" />
      Verified
    </Badge>
  );
}
