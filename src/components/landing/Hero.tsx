"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, MapPin, Plus, Search, User } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface HeroFeaturedCase {
  id: string;
  fullName: string;
  caseNumber: string;
  lastSeenPlace: string;
  lastSeenCity: string | null;
  lastSeenDate: string;
  coverPhoto: string | null;
}

interface HeroProps {
  stats: {
    activeCount: number;
    reunitedCount: number;
    sightingsCount: number;
  };
  featuredCase?: HeroFeaturedCase | null;
}

export default function Hero({ stats, featuredCase }: HeroProps) {
  const router = useRouter();
  const { t } = useLanguage();
  const [query, setQuery] = useState("");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(
      trimmed ? `/missings?q=${encodeURIComponent(trimmed)}` : "/missings"
    );
  }

  const previewName = featuredCase?.fullName ?? "Dawit Tadesse";
  const previewCode = featuredCase
    ? `#${featuredCase.caseNumber.slice(-6)}`
    : "#AFL-418";
  const previewLocation = featuredCase
    ? [featuredCase.lastSeenPlace, featuredCase.lastSeenCity]
        .filter(Boolean)
        .join(", ")
    : "Bole Medhanialem, Addis Ababa";
  const previewDate = featuredCase
    ? new Date(featuredCase.lastSeenDate).toLocaleDateString()
    : "Dec 11, 2026";

  return (
    <section className="bg-background border-b border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left column: Headline, Search, Actions, Live Counts */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-medium tracking-[-0.025em] text-foreground leading-[1.06]">
                {t.hero.titlePrefix}
                <span className="block text-muted-foreground mt-1">
                  {t.hero.titleSuffix}
                </span>
              </h1>
              <p className="text-base sm:text-lg text-muted-foreground max-w-xl leading-relaxed">
                {t.hero.subtitle}
              </p>
            </div>

            {/* Quick Search Bar */}
            <form onSubmit={handleSearch} className="max-w-xl">
              <div className="relative flex items-center">
                <Search
                  className="h-4 w-4 text-text-muted absolute left-3.5 pointer-events-none"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.hero.searchPlaceholder}
                  aria-label={t.hero.searchPlaceholder}
                  className="pl-10 pr-24 h-12 rounded-xl"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 h-9 px-3.5 rounded-lg bg-secondary border border-border text-xs font-medium text-foreground hover:bg-muted transition-colors duration-150 cursor-pointer"
                >
                  {t.hero.searchButton}
                </button>
              </div>
            </form>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Button asChild size="lg">
                <Link href="/missings/new">
                  <Plus className="h-4 w-4" strokeWidth={1.5} />
                  {t.hero.reportCta}
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/missings">
                  {t.hero.browseCta}
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </Link>
              </Button>
            </div>

            {/* Live Platform Metrics */}
            <div className="grid grid-cols-3 gap-6 max-w-lg pt-6 border-t border-border">
              <div className="space-y-1">
                <p className="text-2xl sm:text-3xl font-medium text-foreground tabular-nums leading-none">
                  {stats.activeCount}
                </p>
                <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-primary shrink-0"
                    aria-hidden="true"
                  />
                  {t.hero.activeLabel}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-2xl sm:text-3xl font-medium text-foreground tabular-nums leading-none">
                  {stats.reunitedCount}
                </p>
                <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-success shrink-0"
                    aria-hidden="true"
                  />
                  {t.hero.reunitedLabel}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-2xl sm:text-3xl font-medium text-foreground tabular-nums leading-none">
                  {stats.sightingsCount}
                </p>
                <p className="text-xs text-muted-foreground">
                  {t.hero.sightingsLabel}
                </p>
              </div>
            </div>
          </div>

          {/* Right column: Product Moment — Live Case Bulletin & QR Poster Preview */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-border bg-secondary p-4">
              <div className="rounded-xl border border-border bg-card overflow-hidden shadow-[0_8px_24px_rgba(17,24,39,0.06)]">
                {/* Bulletin Header */}
                <div className="px-4 py-3 border-b border-border flex items-center justify-between gap-2 bg-secondary/60">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full bg-primary"
                      aria-hidden="true"
                    />
                    <span className="text-xs font-medium text-foreground">
                      Active case bulletin
                    </span>
                  </div>
                  <span className="text-xs font-mono text-muted-foreground tabular-nums">
                    {previewCode}
                  </span>
                </div>

                {/* Body */}
                <div className="p-4 space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="h-20 w-16 rounded-lg border border-border bg-secondary shrink-0 overflow-hidden flex items-center justify-center">
                      {featuredCase?.coverPhoto ? (
                        <img
                          src={featuredCase.coverPhoto}
                          alt={previewName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <User
                          className="h-6 w-6 text-text-muted"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <p className="text-base font-medium text-foreground truncate">
                        {previewName}
                      </p>
                      <p className="text-xs text-muted-foreground flex items-start gap-1.5">
                        <MapPin
                          className="h-3.5 w-3.5 shrink-0 mt-0.5 text-text-muted"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                        <span className="line-clamp-2">{previewLocation}</span>
                      </p>
                      <p className="text-xs text-muted-foreground tabular-nums">
                        Last seen {previewDate}
                      </p>
                    </div>
                  </div>

                  {/* Sighting Verification + QR Poster Strip */}
                  <div className="rounded-lg border border-border bg-secondary p-3 flex items-center justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <p className="text-xs font-medium text-foreground">
                        Printable QR poster
                      </p>
                      <p className="text-xs text-muted-foreground leading-snug">
                        Scan to verify sightings and view live case updates
                      </p>
                    </div>

                    {/* Crisp geometric QR mark */}
                    <div
                      className="h-12 w-12 shrink-0 rounded-md border border-border bg-white p-1.5 grid grid-cols-5 gap-0.5"
                      aria-hidden="true"
                    >
                      <span className="col-span-2 row-span-2 bg-foreground rounded-[1px]" />
                      <span className="bg-transparent" />
                      <span className="col-span-2 row-span-2 bg-foreground rounded-[1px]" />
                      <span className="bg-foreground rounded-[1px]" />
                      <span className="bg-transparent" />
                      <span className="bg-foreground rounded-[1px]" />
                      <span className="bg-foreground rounded-[1px]" />
                      <span className="bg-transparent" />
                      <span className="col-span-2 row-span-2 bg-foreground rounded-[1px]" />
                      <span className="bg-foreground rounded-[1px]" />
                      <span className="bg-primary rounded-[1px]" />
                      <span className="bg-foreground rounded-[1px]" />
                      <span className="bg-foreground rounded-[1px]" />
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="px-4 py-2.5 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
                  <span>Moderated sightings log</span>
                  {featuredCase ? (
                    <Link
                      href={`/missings/${featuredCase.id}`}
                      className="font-medium text-foreground hover:text-primary transition-colors duration-150"
                    >
                      View case
                    </Link>
                  ) : (
                    <Link
                      href="/missings"
                      className="font-medium text-foreground hover:text-primary transition-colors duration-150"
                    >
                      Open directory
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
