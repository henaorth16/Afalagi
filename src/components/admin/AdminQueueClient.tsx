"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CheckCircle2, Eye, ShieldCheck, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  CaseStatusBadge,
  CaseTypeBadge,
  VerifiedBadge,
  VulnerableBadge,
} from "@/components/missings/CaseStatusBadge";
import {
  getModerationQueue,
  moderateCase,
  moderateSighting,
} from "@/lib/api/admin";
import { adminKeys, missingPersonKeys } from "@/lib/query-keys";

export default function AdminQueueClient() {
  const queryClient = useQueryClient();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: adminKeys.queue(),
    queryFn: getModerationQueue,
  });

  const caseMutation = useMutation({
    mutationFn: ({
      id,
      isVerified,
      status,
    }: {
      id: string;
      isVerified?: boolean;
      status?: string;
    }) => moderateCase(id, { isVerified, status }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: adminKeys.all }),
        queryClient.invalidateQueries({ queryKey: missingPersonKeys.all }),
      ]);
      toast.success("Case updated.");
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Failed to moderate case."
      );
    },
  });

  const sightingMutation = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: "PENDING" | "VERIFIED" | "FALSE_LEAD" | "RESOLVED";
    }) => moderateSighting(id, status),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: adminKeys.all }),
        queryClient.invalidateQueries({ queryKey: missingPersonKeys.all }),
      ]);
      toast.success("Sighting status updated.");
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Failed to moderate sighting."
      );
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-40 rounded-xl border border-border bg-secondary" />
        <div className="h-40 rounded-xl border border-border bg-secondary" />
      </div>
    );
  }

  if (isError) {
    return (
      <Card className="p-8 text-center space-y-3">
        <p className="text-sm text-destructive">
          {error instanceof Error
            ? error.message
            : "Failed to load moderation queue"}
        </p>
        <Button type="button" variant="outline" onClick={() => refetch()}>
          Retry
        </Button>
      </Card>
    );
  }

  const cases = data?.cases ?? [];
  const sightings = data?.sightings ?? [];

  return (
    <div className="space-y-8">
      {/* Pending Sightings Queue */}
      <section className="space-y-4">
        <h2 className="text-xl font-medium tracking-[-0.01em] flex items-center gap-2 tabular-nums">
          <Eye className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
          Pending sightings ({sightings.length})
        </h2>

        {sightings.length === 0 ? (
          <Card className="p-6 text-sm text-muted-foreground">
            No pending sightings to review
          </Card>
        ) : (
          <div className="space-y-3">
            {sightings.map((sighting) => (
              <Card key={sighting.id} className="p-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1 text-sm">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/missings/${sighting.missingPerson.id}`}
                        className="font-medium text-foreground hover:text-primary transition-colors duration-150"
                      >
                        {sighting.missingPerson.fullName}
                      </Link>
                      <span className="text-xs font-mono text-muted-foreground tabular-nums">
                        #{sighting.missingPerson.caseNumber.slice(-6)}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      Seen at {sighting.location} on{" "}
                      {new Date(sighting.seenAt).toLocaleDateString()}
                      {sighting.reporterName || sighting.reporterPhone
                        ? ` · Tipster: ${[
                            sighting.reporterName,
                            sighting.reporterPhone,
                          ]
                            .filter(Boolean)
                            .join(" / ")}`
                        : " · Anonymous tip"}
                    </p>
                    <p className="text-muted-foreground">
                      {sighting.description}
                    </p>
                    {sighting.photoUrl && (
                      <a
                        href={sighting.photoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block text-xs font-medium text-primary hover:underline pt-1"
                      >
                        View attached evidence
                      </a>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Button
                      type="button"
                      size="sm"
                      disabled={sightingMutation.isPending}
                      onClick={() =>
                        sightingMutation.mutate({
                          id: sighting.id,
                          status: "VERIFIED",
                        })
                      }
                    >
                      <CheckCircle2 className="h-4 w-4" strokeWidth={1.5} />
                      Verify
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={sightingMutation.isPending}
                      onClick={() =>
                        sightingMutation.mutate({
                          id: sighting.id,
                          status: "FALSE_LEAD",
                        })
                      }
                    >
                      <XCircle className="h-4 w-4" strokeWidth={1.5} />
                      False lead
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Cases Verification Queue */}
      <section className="space-y-4">
        <h2 className="text-xl font-medium tracking-[-0.01em] flex items-center gap-2 tabular-nums">
          <ShieldCheck
            className="h-4 w-4 text-muted-foreground"
            strokeWidth={1.5}
          />
          Case verification and moderation ({cases.length})
        </h2>

        <div className="space-y-3">
          {cases.map((item) => (
            <Card key={item.id}>
              <CardHeader className="pb-2">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/missings/${item.id}`}
                        className="font-medium text-base text-foreground hover:text-primary transition-colors duration-150"
                      >
                        {item.fullName}
                      </Link>
                      <CaseTypeBadge caseType={item.caseType} />
                      <CaseStatusBadge status={item.status} />
                      {item.isVulnerable && <VulnerableBadge />}
                      {item.isVerified && <VerifiedBadge />}
                    </div>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      Reported by {item.reporter.name || item.reporter.email} ·{" "}
                      {item.lastSeenPlace} · {item._count.sightings} sighting
                      {item._count.sightings === 1 ? "" : "s"}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {item.status === "PENDING_REVIEW" && (
                      <Button
                        type="button"
                        size="sm"
                        disabled={caseMutation.isPending}
                        onClick={() =>
                          caseMutation.mutate({
                            id: item.id,
                            status: "ACTIVE",
                            isVerified: true,
                          })
                        }
                      >
                        Approve & verify
                      </Button>
                    )}

                    <Button
                      type="button"
                      size="sm"
                      variant={item.isVerified ? "outline" : "secondary"}
                      disabled={caseMutation.isPending}
                      onClick={() =>
                        caseMutation.mutate({
                          id: item.id,
                          isVerified: !item.isVerified,
                        })
                      }
                    >
                      {item.isVerified ? "Unverify" : "Verify case"}
                    </Button>

                    {item.status !== "ARCHIVED" && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        disabled={caseMutation.isPending}
                        onClick={() =>
                          caseMutation.mutate({
                            id: item.id,
                            status: "ARCHIVED",
                          })
                        }
                      >
                        Archive
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
