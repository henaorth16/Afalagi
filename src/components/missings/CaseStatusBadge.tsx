import { AlertTriangle, CheckCircle2, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const STATUS_STYLES: Record<string, { label: string; className: string }> = {
  PENDING_REVIEW: {
    label: "Pending Review",
    className: "border-amber-200 bg-amber-50 text-amber-800",
  },
  ACTIVE: {
    label: "Active",
    className: "border-primary-border bg-primary-light text-orange-800",
  },
  FOUND: {
    label: "Found",
    className: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  REUNITED: {
    label: "Reunited",
    className: "border-green-200 bg-green-50 text-green-800",
  },
  CLOSED: {
    label: "Closed",
    className: "border-border bg-secondary text-muted-foreground",
  },
  ARCHIVED: {
    label: "Archived",
    className: "border-border bg-secondary text-muted-foreground",
  },
};

export function CaseStatusBadge({ status }: { status: string }) {
  const config = STATUS_STYLES[status] ?? {
    label: status,
    className: "border-border bg-secondary text-muted-foreground",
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
    <Badge
      variant="secondary"
      className="border border-border bg-secondary text-foreground"
    >
      {caseType === "FOUND_PERSON" ? "Found Person" : "Missing Person"}
    </Badge>
  );
}

export function VulnerableBadge() {
  return (
    <Badge variant="outline" className="border-red-200 bg-red-50 text-red-700">
      <AlertTriangle className="h-3 w-3" />
      Priority
    </Badge>
  );
}

export function VerifiedBadge() {
  return (
    <Badge
      variant="outline"
      className="border-blue-200 bg-blue-50 text-blue-700"
    >
      <ShieldCheck className="h-3 w-3" />
      Verified
    </Badge>
  );
}
