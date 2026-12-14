"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, PlusCircle, Search } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface HeroProps {
  stats: {
    activeCount: number;
    reunitedCount: number;
    sightingsCount: number;
  };
}

export default function Hero({ stats }: HeroProps) {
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

  return (
    <section className="bg-background border-b border-border">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 text-center space-y-6">
        <div className="inline-flex items-center rounded-full border border-primary-border bg-primary-light px-3.5 py-1 text-xs font-medium text-orange-800">
          {t.hero.badge}
        </div>

        <div className="space-y-4 max-w-3xl mx-auto">
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground leading-tight">
            <span className="text-primary">{t.hero.titlePrefix}</span>{" "}
            {t.hero.titleSuffix}
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            {t.hero.subtitle}
          </p>
        </div>

        {/* Quick Search Bar */}
        <form
          onSubmit={handleSearch}
          className="max-w-2xl mx-auto flex flex-col sm:flex-row gap-2.5 pt-1"
        >
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.hero.searchPlaceholder}
              aria-label={t.hero.searchPlaceholder}
              className="pl-10 h-11"
            />
          </div>
          <Button type="submit" size="lg" className="sm:px-6">
            {t.hero.searchButton}
          </Button>
        </form>

        {/* Primary & Secondary Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
          <Button asChild size="lg">
            <Link href="/missings/new">
              <PlusCircle className="h-4 w-4" />
              {t.hero.reportCta}
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/missings">
              {t.hero.browseCta}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {/* Live Platform Metrics */}
        <div className="grid grid-cols-3 gap-4 max-w-xl mx-auto pt-6 border-t border-border">
          <div>
            <p className="text-2xl font-bold text-foreground">
              {stats.activeCount}
            </p>
            <p className="text-xs text-muted-foreground">
              {t.hero.activeLabel}
            </p>
          </div>
          <div>
            <p className="text-2xl font-bold text-success">
              {stats.reunitedCount}
            </p>
            <p className="text-xs text-muted-foreground">
              {t.hero.reunitedLabel}
            </p>
          </div>
          <div>
            <p className="text-2xl font-bold text-primary">
              {stats.sightingsCount}
            </p>
            <p className="text-xs text-muted-foreground">
              {t.hero.sightingsLabel}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
