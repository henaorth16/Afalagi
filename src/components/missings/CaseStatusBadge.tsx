import { AlertTriangle, CheckCircle2, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const STATUS_STYLES: Record<string, { label: string; className: string; dot?: string }> = {
  PENDING_REVIEW: {
    label: "Pending review",
    className: "border-amber-200 bg-amber-50 text-amber-900",
    dot: "bg-amber-600",
  },
  ACTIVE: {
    label: "Active",
    className: "border-primary-border bg-primary-light text-[#9a3412]",
    dot: "bg-primary",
  },
  FOUND: {
    label: "Found",
    className: "border-emerald-200 bg-emerald-50 text-emerald-900",
    dot: "bg-emerald-600",
  },
  REUNITED: {
    label: "Reunited",
    className: "border-green-200 bg-green-50 text-green-900",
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
      {status === "REUNITED" ? (
        <CheckCircle2 className="h-3 w-3" strokeWidth={1.5} />
      ) : config.dot ? (
        <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} aria-hidden="true" />
      ) : null}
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
      {caseType === "FOUND_PERSON" ? "Found person" : "Missing person"}
    </Badge>
  );
}

export function VulnerableBadge() {
  return (
    <Badge variant="outline" className="border-red-200 bg-red-50 text-red-800">
      <AlertTriangle className="h-3 w-3" strokeWidth={1.5} />
      Priority
    </Badge>
  );
}

export function VerifiedBadge() {
  return (
    <Badge
      variant="outline"
      className="border-blue-200 bg-blue-50 text-blue-800"
    >
      <ShieldCheck className="h-3 w-3" strokeWidth={1.5} />
      Verified
    </Badge>
  );
}
