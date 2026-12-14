"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Eye,
  MapPin,
  RotateCcw,
  Search,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getMissingPersons,
  MissingPersonListItem,
} from "@/lib/api/missing-persons";
import { missingPersonKeys } from "@/lib/query-keys";
import {
  CaseStatusBadge,
  CaseTypeBadge,
  VerifiedBadge,
  VulnerableBadge,
} from "@/components/missings/CaseStatusBadge";

function getAgeDisplay(item: MissingPersonListItem): string | null {
  if (item.dob) {
    const birthYear = new Date(item.dob).getUTCFullYear();
    const currentYear = new Date().getUTCFullYear();
    const age = currentYear - birthYear;
    if (age >= 0 && age <= 130) return `Age ~${age}`;
  }
  if (item.estimatedAge !== null && item.estimatedAge !== undefined) {
    return `Est. age ${item.estimatedAge}`;
  }
  return null;
}

export default function MissingDirectory() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";
  const [searchInput, setSearchInput] = useState(initialQuery);
  const [q, setQ] = useState(initialQuery);
  const [caseType, setCaseType] = useState<string>("ALL");
  const [status, setStatus] = useState<string>("ALL");
  const [region, setRegion] = useState("");
  const [city, setCity] = useState("");
  const [page, setPage] = useState(1);

  const queryParams = {
    ...(q ? { q } : {}),
    ...(caseType !== "ALL" ? { caseType } : {}),
    ...(status !== "ALL" ? { status } : {}),
    ...(region.trim() ? { region: region.trim() } : {}),
    ...(city.trim() ? { city: city.trim() } : {}),
    page,
    limit: 12,
  };

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: missingPersonKeys.list(queryParams),
    queryFn: () => getMissingPersons(queryParams),
    placeholderData: keepPreviousData,
  });

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    setQ(searchInput.trim());
  }

  function handleReset() {
    setSearchInput("");
    setQ("");
    setCaseType("ALL");
    setStatus("ALL");
    setRegion("");
    setCity("");
    setPage(1);
  }

  const records = data?.data ?? [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-6">
      {/* Search & Filters */}
      <form
        onSubmit={handleSearchSubmit}
        className="rounded-xl border border-border bg-card p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by name, alias, place, or case number..."
              className="pl-9"
            />
          </div>
          <Button type="submit">Search</Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleReset}
            aria-label="Reset filters"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Select
            value={caseType}
            onValueChange={(value) => {
              setCaseType(value);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Report Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Report Types</SelectItem>
              <SelectItem value="MISSING">Missing Persons</SelectItem>
              <SelectItem value="FOUND_PERSON">Found Persons</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={status}
            onValueChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Public Statuses</SelectItem>
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="FOUND">Found</SelectItem>
              <SelectItem value="REUNITED">Reunited</SelectItem>
              <SelectItem value="CLOSED">Closed</SelectItem>
            </SelectContent>
          </Select>

          <Input
            value={region}
            onChange={(e) => {
              setRegion(e.target.value);
              setPage(1);
            }}
            placeholder="Filter by region..."
          />

          <Input
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              setPage(1);
            }}
            placeholder="Filter by city..."
          />
        </div>
      </form>

      {/* Results meta */}
      {pagination && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Showing {records.length} of {pagination.total} case
            {pagination.total === 1 ? "" : "s"}
          </span>
          {isFetching && <span>Refreshing...</span>}
        </div>
      )}

      {/* Loading State */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-80 rounded-xl border border-border bg-card animate-pulse"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-xl border border-destructive/40 bg-card p-8 text-center space-y-3">
          <p className="text-sm text-destructive">
            {error instanceof Error
              ? error.message
              : "Failed to load cases."}
          </p>
          <Button type="button" variant="outline" onClick={() => refetch()}>
            Try Again
          </Button>
        </div>
      ) : records.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-10 text-center space-y-3">
          <p className="text-base font-medium">No matching cases found</p>
          <p className="text-sm text-muted-foreground">
            Try clearing your filters or submit a new case report.
          </p>
          <div className="flex justify-center gap-2 pt-2">
            <Button type="button" variant="outline" onClick={handleReset}>
              Clear Filters
            </Button>
            <Button asChild>
              <Link href="/missings/new">Report a Case</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {records.map((person) => {
            const coverPhoto = person.photos[0]?.url || person.photoUrl;
            const ageLabel = getAgeDisplay(person);
            const locationText = [
              person.lastSeenPlace,
              person.lastSeenCity,
              person.lastSeenRegion,
            ]
              .filter(Boolean)
              .join(", ");

            return (
              <Card
                key={person.id}
                className="overflow-hidden flex flex-col justify-between py-0 gap-0"
              >
                <div>
                  <div className="relative h-52 w-full bg-muted flex items-center justify-center overflow-hidden">
                    {coverPhoto ? (
                      <img
                        src={coverPhoto}
                        alt={person.fullName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <User className="h-14 w-14 text-muted-foreground/50" />
                    )}
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      <CaseStatusBadge status={person.status} />
                      {person.isVulnerable && <VulnerableBadge />}
                      {person.isVerified && <VerifiedBadge />}
                    </div>
                  </div>

                  <CardHeader className="p-4 pb-2 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <CaseTypeBadge caseType={person.caseType} />
                      <span className="text-xs text-muted-foreground font-mono">
                        #{person.caseNumber.slice(-6)}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold leading-snug">
                      {person.fullName}
                    </h3>
                    {person.aliases.length > 0 && (
                      <p className="text-xs text-muted-foreground">
                        Also known as: {person.aliases.join(", ")}
                      </p>
                    )}
                  </CardHeader>

                  <CardContent className="px-4 pb-4 space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 shrink-0" />
                      <span>
                        {person.gender}
                        {ageLabel ? ` · ${ageLabel}` : ""}
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{locationText}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 shrink-0" />
                      <span>
                        Last seen{" "}
                        {new Date(person.lastSeenDate).toLocaleDateString()}
                      </span>
                    </div>
                  </CardContent>
                </div>

                <CardFooter className="px-4 py-3 border-t border-border flex items-center justify-between">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Eye className="h-3.5 w-3.5" />
                    {person._count.sightings} sighting
                    {person._count.sightings === 1 ? "" : "s"}
                  </span>
                  <Button asChild size="sm">
                    <Link href={`/missings/${person.id}`}>View Details</Link>
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page >= pagination.totalPages}
            onClick={() =>
              setPage((p) => Math.min(pagination.totalPages, p + 1))
            }
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
