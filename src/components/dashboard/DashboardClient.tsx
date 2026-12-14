"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Edit,
  ExternalLink,
  Eye,
  FolderOpen,
  MapPin,
  Trash2,
  User,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CaseStatusBadge,
  CaseTypeBadge,
  VulnerableBadge,
} from "@/components/missings/CaseStatusBadge";
import {
  deleteMissingPerson,
  getMissingPersons,
  updateMissingPersonStatus,
} from "@/lib/api/missing-persons";
import { missingPersonKeys } from "@/lib/query-keys";

interface FamilySummary {
  id: string;
  familyName: string;
  originRegion: string | null;
  originCity: string | null;
  memberCount: number;
}

interface SightingSummary {
  id: string;
  missingPersonId: string;
  personName: string;
  location: string;
  seenAt: string;
  status: string;
  description: string;
  reporterName: string | null;
  reporterPhone: string | null;
  photoUrl: string | null;
}

interface DashboardClientProps {
  families: FamilySummary[];
  recentSightings: SightingSummary[];
}

export default function DashboardClient({
  families,
  recentSightings,
}: DashboardClientProps) {
  const queryClient = useQueryClient();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: missingPersonKeys.list({ mine: "true", limit: 50 }),
    queryFn: () => getMissingPersons({ mine: "true", limit: 50 }),
  });

  const statusMutation = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: "ACTIVE" | "FOUND" | "REUNITED" | "CLOSED";
    }) => updateMissingPersonStatus(id, { status }),
      onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: missingPersonKeys.all });
      toast.success("Case status updated");
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Failed to update status"
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteMissingPerson(id),
    onSuccess: async () => {
      setConfirmDeleteId(null);
      await queryClient.invalidateQueries({ queryKey: missingPersonKeys.all });
      toast.success("Case archived");
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Failed to archive case"
      );
    },
  });

  const cases = data?.data ?? [];
  const activeCount = cases.filter((c) => c.status === "ACTIVE").length;
  const resolvedCount = cases.filter(
    (c) => c.status === "FOUND" || c.status === "REUNITED"
  ).length;
  const totalSightings = cases.reduce(
    (acc, item) => acc + item._count.sightings,
    0
  );
  const pendingSightingAlerts = recentSightings.filter(
    (s) => s.status === "PENDING"
  ).length;

  return (
    <div className="space-y-8">
      {pendingSightingAlerts > 0 && (
        <div className="rounded-xl border border-primary-border bg-primary-light px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
          <span>
            You have{" "}
            <strong className="font-medium text-[#9a3412] tabular-nums">
              {pendingSightingAlerts}
            </strong>{" "}
            unreviewed community sighting tip
            {pendingSightingAlerts === 1 ? "" : "s"} on your cases
          </span>
          <a
            href="#recent-sightings"
            className="text-[#9a3412] font-medium hover:underline"
          >
            Review sightings
          </a>
        </div>
      )}
      {/* Stats Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-border bg-card p-5 space-y-2">
          <p className="text-xs text-muted-foreground">Total cases</p>
          <p className="text-3xl font-medium text-foreground tabular-nums leading-none">
            {isLoading ? "—" : cases.length}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5 space-y-2">
          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
            Active searches
          </p>
          <p className="text-3xl font-medium text-primary tabular-nums leading-none">
            {isLoading ? "—" : activeCount}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5 space-y-2">
          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" />
            Found / reunited
          </p>
          <p className="text-3xl font-medium text-foreground tabular-nums leading-none">
            {isLoading ? "—" : resolvedCount}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5 space-y-2">
          <p className="text-xs text-muted-foreground">Sightings logged</p>
          <p className="text-3xl font-medium text-foreground tabular-nums leading-none">
            {isLoading ? "—" : totalSightings}
          </p>
        </div>
      </div>

      {/* Reported Cases */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-medium tracking-[-0.01em] text-foreground">
            Your reported cases
          </h2>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-24 rounded-xl border border-border bg-secondary"
              />
            ))}
          </div>
        ) : isError ? (
          <Card className="p-6 text-center space-y-3">
            <p className="text-sm text-destructive">
              {error instanceof Error
                ? error.message
                : "Could not load your cases"}
            </p>
            <Button type="button" variant="outline" onClick={() => refetch()}>
              Retry
            </Button>
          </Card>
        ) : cases.length === 0 ? (
          <Card className="p-8 text-center space-y-3">
            <FolderOpen
              className="h-8 w-8 text-text-muted mx-auto"
              strokeWidth={1.5}
            />
            <div className="space-y-1">
              <p className="font-medium text-foreground">No reported cases yet</p>
              <p className="text-sm text-muted-foreground">
                Submit a missing or found person report to manage updates and
                sightings here.
              </p>
            </div>
            <div>
              <Button asChild>
                <Link href="/missings/new">Create first report</Link>
              </Button>
            </div>
          </Card>
        ) : (
          <div className="space-y-3">
            {cases.map((person) => {
              const coverPhoto = person.photos[0]?.url || person.photoUrl;
              const isConfirming = confirmDeleteId === person.id;

              return (
                <Card key={person.id} className="p-4">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="h-16 w-16 rounded-lg border border-border bg-secondary overflow-hidden shrink-0 flex items-center justify-center">
                        {coverPhoto ? (
                          <img
                            src={coverPhoto}
                            alt={person.fullName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <User
                            className="h-6 w-6 text-text-muted"
                            strokeWidth={1.5}
                          />
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/missings/${person.id}`}
                            className="font-medium text-base text-foreground hover:text-primary transition-colors duration-150"
                          >
                            {person.fullName}
                          </Link>
                          <CaseTypeBadge caseType={person.caseType} />
                          <CaseStatusBadge status={person.status} />
                          {person.isVulnerable && <VulnerableBadge />}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1.5">
                            <MapPin
                              className="h-3.5 w-3.5 text-text-muted"
                              strokeWidth={1.5}
                            />
                            {person.lastSeenPlace}
                          </span>
                          <span className="flex items-center gap-1.5 tabular-nums">
                            <Eye
                              className="h-3.5 w-3.5 text-text-muted"
                              strokeWidth={1.5}
                            />
                            {person._count.sightings} sighting
                            {person._count.sightings === 1 ? "" : "s"}
                          </span>
                          <span className="font-mono tabular-nums">
                            #{person.caseNumber.slice(-6)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Select
                        value={
                          person.status === "ACTIVE" ||
                          person.status === "FOUND" ||
                          person.status === "REUNITED" ||
                          person.status === "CLOSED"
                            ? person.status
                            : undefined
                        }
                        disabled={statusMutation.isPending}
                        onValueChange={(value) =>
                          statusMutation.mutate({
                            id: person.id,
                            status: value as
                              | "ACTIVE"
                              | "FOUND"
                              | "REUNITED"
                              | "CLOSED",
                          })
                        }
                      >
                        <SelectTrigger size="sm" className="w-36 text-xs">
                          <SelectValue placeholder="Set status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ACTIVE">Active</SelectItem>
                          <SelectItem value="FOUND">Mark found</SelectItem>
                          <SelectItem value="REUNITED">
                            Mark reunited
                          </SelectItem>
                          <SelectItem value="CLOSED">Close case</SelectItem>
                        </SelectContent>
                      </Select>

                      <Button asChild size="sm" variant="outline">
                        <Link href={`/missings/${person.id}`}>
                          <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
                          View
                        </Link>
                      </Button>

                      <Button asChild size="sm" variant="secondary">
                        <Link href={`/missings/edit/${person.id}`}>
                          <Edit className="h-3.5 w-3.5" strokeWidth={1.5} />
                          Edit
                        </Link>
                      </Button>

                      {isConfirming ? (
                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            disabled={deleteMutation.isPending}
                            onClick={() => deleteMutation.mutate(person.id)}
                          >
                            Confirm
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          aria-label={`Archive ${person.fullName}`}
                          onClick={() => setConfirmDeleteId(person.id)}
                        >
                          <Trash2
                            className="h-4 w-4 text-destructive"
                            strokeWidth={1.5}
                          />
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Associated Families & Recent Sightings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2 tabular-nums">
              <Users
                className="h-4 w-4 text-muted-foreground"
                strokeWidth={1.5}
              />
              Family groups ({families.length})
            </CardTitle>
            <Button asChild size="sm" variant="outline">
              <Link href="/families">Manage families</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {families.length > 0 ? (
              families.map((family) => (
                <div
                  key={family.id}
                  className="rounded-lg border border-border p-3 flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-medium">{family.familyName}</p>
                    <p className="text-xs text-muted-foreground">
                      {[family.originCity, family.originRegion]
                        .filter(Boolean)
                        .join(", ") || "Origin unspecified"}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {family.memberCount} linked case
                    {family.memberCount === 1 ? "" : "s"}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground">
                No family groups created yet. Create a household group to link
                related cases.
              </p>
            )}
          </CardContent>
        </Card>

        <Card id="recent-sightings">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2 tabular-nums">
              <Eye
                className="h-4 w-4 text-muted-foreground"
                strokeWidth={1.5}
              />
              Recent sightings on your cases ({recentSightings.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {recentSightings.length > 0 ? (
              recentSightings.map((sighting) => (
                <div
                  key={sighting.id}
                  className="rounded-lg border border-border p-3 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href={`/missings/${sighting.missingPersonId}`}
                      className="font-medium hover:text-primary transition-colors duration-150"
                    >
                      {sighting.personName}
                    </Link>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {new Date(sighting.seenAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {sighting.location} · {sighting.status}
                  </p>
                  <p className="text-muted-foreground line-clamp-2">
                    {sighting.description}
                  </p>
                  {(sighting.reporterName || sighting.reporterPhone) && (
                    <p className="text-xs text-primary pt-1 tabular-nums">
                      Tip contact:{" "}
                      {[sighting.reporterName, sighting.reporterPhone]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  )}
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
              ))
            ) : (
              <p className="text-muted-foreground">
                No sightings submitted for your cases yet
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
