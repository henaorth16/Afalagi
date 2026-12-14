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
        className="rounded-xl border border-border bg-card p-5 space-y-4"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="h-4 w-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search name, alias, place, or case number"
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
            <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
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
              <SelectValue placeholder="Report type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All report types</SelectItem>
              <SelectItem value="MISSING">Missing persons</SelectItem>
              <SelectItem value="FOUND_PERSON">Found persons</SelectItem>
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
              <SelectItem value="ALL">All public statuses</SelectItem>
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
            placeholder="Region"
            aria-label="Filter by region"
          />

          <Input
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              setPage(1);
            }}
            placeholder="City"
            aria-label="Filter by city"
          />
        </div>
      </form>

      {/* Results meta */}
      {pagination && (
        <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
          <span>
            Showing {records.length} of {pagination.total} case
            {pagination.total === 1 ? "" : "s"}
          </span>
          {isFetching && <span>Updating</span>}
        </div>
      )}

      {/* Loading State */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-80 rounded-xl border border-border bg-secondary"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-xl border border-destructive/30 bg-card p-8 text-center space-y-3">
          <p className="text-sm text-destructive">
            {error instanceof Error
              ? error.message
              : "Failed to load cases"}
          </p>
          <Button type="button" variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : records.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-10 text-center space-y-3">
          <p className="text-base font-medium text-foreground">
            No matching cases found
          </p>
          <p className="text-sm text-muted-foreground">
            Clear your filters or submit a new case report
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Button type="button" variant="outline" onClick={handleReset}>
              Clear filters
            </Button>
            <Button asChild>
              <Link href="/missings/new">Report a case</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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
                  <div className="h-52 w-full bg-secondary border-b border-border flex items-center justify-center overflow-hidden">
                    {coverPhoto ? (
                      <img
                        src={coverPhoto}
                        alt={person.fullName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <User
                        className="h-12 w-12 text-text-muted"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  <CardHeader className="p-5 pb-3 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        <CaseStatusBadge status={person.status} />
                        <CaseTypeBadge caseType={person.caseType} />
                        {person.isVulnerable && <VulnerableBadge />}
                        {person.isVerified && <VerifiedBadge />}
                      </div>
                      <span className="text-xs text-muted-foreground font-mono tabular-nums shrink-0">
                        #{person.caseNumber.slice(-6)}
                      </span>
                    </div>
                    <h2 className="text-base font-medium leading-snug text-foreground">
                      {person.fullName}
                    </h2>
                    {person.aliases.length > 0 && (
                      <p className="text-xs text-muted-foreground">
                        Also known as {person.aliases.join(", ")}
                      </p>
                    )}
                  </CardHeader>

                  <CardContent className="px-5 pb-5 space-y-2 text-xs text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <User
                        className="h-4 w-4 shrink-0 text-text-muted"
                        strokeWidth={1.5}
                      />
                      <span className="tabular-nums">
                        {person.gender}
                        {ageLabel ? ` · ${ageLabel}` : ""}
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin
                        className="h-4 w-4 shrink-0 mt-0.5 text-text-muted"
                        strokeWidth={1.5}
                      />
                      <span className="line-clamp-2">{locationText}</span>
                    </div>
                    <div className="flex items-center gap-2 tabular-nums">
                      <Calendar
                        className="h-4 w-4 shrink-0 text-text-muted"
                        strokeWidth={1.5}
                      />
                      <span>
                        Last seen{" "}
                        {new Date(person.lastSeenDate).toLocaleDateString()}
                      </span>
                    </div>
                  </CardContent>
                </div>

                <CardFooter className="px-5 py-3 border-t border-border flex items-center justify-between">
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5 tabular-nums">
                    <Eye className="h-4 w-4 text-text-muted" strokeWidth={1.5} />
                    {person._count.sightings} sighting
                    {person._count.sightings === 1 ? "" : "s"}
                  </span>
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/missings/${person.id}`}>View case</Link>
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
            <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
            Previous
          </Button>
          <span className="text-xs text-muted-foreground tabular-nums">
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
            <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
          </Button>
        </div>
      )}
    </div>
  );
}
