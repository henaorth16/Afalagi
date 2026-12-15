"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Plus, Search } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { HeroImage } from "@/lib/hero-images";

interface HeroProps {
  stats: {
    activeCount: number;
    reunitedCount: number;
    sightingsCount: number;
  };
  heroImages?: HeroImage[];
}

interface CollageCardStyle {
  wrapperClass: string;
  isFocal?: boolean;
}

interface PlacedImage {
  image: HeroImage;
  style: CollageCardStyle;
}

const DEFAULT_HERO_IMAGES: HeroImage[] = [
  { src: "/images/hero/father.webp", width: 864, height: 1152 },
  { src: "/images/hero/father2.webp", width: 1310, height: 736 },
  { src: "/images/hero/miss.webp", width: 662, height: 514 },
  { src: "/images/hero/mother.webp", width: 1122, height: 1402 },
  { src: "/images/hero/mother2.webp", width: 828, height: 907 },
  { src: "/images/hero/old-pg.webp", width: 700, height: 966 },
];

function pickBestImageIndex(
  pool: HeroImage[],
  idealRatio: number,
  preferLargeArea = false
): number {
  let bestIndex = 0;
  let bestScore = Infinity;
  pool.forEach((img, idx) => {
    const ratio = img.width / img.height;
    const ratioDiff = Math.abs(ratio - idealRatio);
    const areaBonus = preferLargeArea ? -(img.width * img.height) / 1e8 : 0;
    const score = ratioDiff + areaBonus;
    if (score < bestScore) {
      bestScore = score;
      bestIndex = idx;
    }
  });
  return bestIndex;
}

/**
 * Arranges all hero images into 3 staggered columns modeled after the reference moodboard:
 * Left column (top-left landscape + bottom-left portrait),
 * Center column (elevated focal portrait),
 * Right column (top-right, mid-right, bottom-right).
 * Any additional images beyond 6 are distributed cleanly across the 3 columns.
 */
function buildCollageColumns(images: HeroImage[]): {
  left: PlacedImage[];
  center: PlacedImage[];
  right: PlacedImage[];
} {
  const pool = [...images];
  const take = (idealRatio: number, preferLargeArea = false): HeroImage | null => {
    if (pool.length === 0) return null;
    const idx = pickBestImageIndex(pool, idealRatio, preferLargeArea);
    return pool.splice(idx, 1)[0];
  };

  const left: PlacedImage[] = [];
  const center: PlacedImage[] = [];
  const right: PlacedImage[] = [];

  // Match distinctive aspect ratios first so no photo is cropped blindly
  const topLeft = take(1.75);
  const topRight = take(1.32);
  const bottomRight = take(0.92);
  const focal = take(0.8, true);
  const midRight = take(0.75);
  const bottomLeft = take(0.72);

  if (focal) {
    center.push({
      image: focal,
      style: {
        isFocal: true,
        wrapperClass:
          "relative z-20 rounded-[20px] sm:rounded-[24px] ring-[5px] ring-background shadow-[0_14px_34px_rgba(17,24,39,0.10)]",
      },
    });
  }
  if (topLeft) {
    left.push({
      image: topLeft,
      style: {
        wrapperClass:
          "relative z-10 mt-3 -mr-4 sm:-mr-5 rounded-[18px] sm:rounded-[22px] shadow-[0_8px_24px_rgba(17,24,39,0.06)]",
      },
    });
  }
  if (bottomLeft) {
    left.push({
      image: bottomLeft,
      style: {
        wrapperClass:
          "relative z-10 mt-5 sm:mt-8 -mr-3 sm:-mr-4 rounded-[18px] sm:rounded-[22px] shadow-[0_8px_24px_rgba(17,24,39,0.06)]",
      },
    });
  }
  if (topRight) {
    right.push({
      image: topRight,
      style: {
        wrapperClass:
          "relative z-10 w-[88%] ml-auto rounded-[16px] sm:rounded-[20px] shadow-[0_6px_20px_rgba(17,24,39,0.05)]",
      },
    });
  }
  if (midRight) {
    right.push({
      image: midRight,
      style: {
        wrapperClass:
          "relative z-10 w-[86%] ml-auto rounded-[18px] sm:rounded-[20px] shadow-[0_8px_24px_rgba(17,24,39,0.06)]",
      },
    });
  }
  if (bottomRight) {
    right.push({
      image: bottomRight,
      style: {
        wrapperClass:
          "relative z-30 -ml-4 sm:-ml-5 rounded-[18px] sm:rounded-[22px] ring-[5px] ring-background shadow-[0_10px_28px_rgba(17,24,39,0.08)]",
      },
    });
  }

  // Include any extra images if more than 6 exist in public/images
  const columns = [left, right, center];
  pool.forEach((image, idx) => {
    columns[idx % columns.length].push({
      image,
      style: {
        wrapperClass:
          "relative z-10 rounded-[18px] sm:rounded-[22px] shadow-[0_8px_24px_rgba(17,24,39,0.06)]",
      },
    });
  });

  return { left, center, right };
}

function CollageCard({ image, style }: PlacedImage) {
  return (
    <div className={`overflow-hidden bg-secondary ${style.wrapperClass}`}>
      <Image
        src={image.src}
        alt="Afalagi community photo"
        width={image.width}
        height={image.height}
        unoptimized
        preload={style.isFocal}
        loading={style.isFocal ? undefined : "eager"}
        className="w-full h-auto block"
      />
    </div>
  );
}

export default function Hero({ stats, heroImages }: HeroProps) {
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

  const sourceImages =
    heroImages && heroImages.length > 0 ? heroImages : DEFAULT_HERO_IMAGES;
  const { left, center, right } = buildCollageColumns(sourceImages);

  return (
    <section className="bg-background border-b border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left column: Headline, Search, Actions, Live Counts */}
          <div className="lg:col-span-6 space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl sm:text-5xl lg:text-[46px] xl:text-[52px] font-medium tracking-[-0.025em] text-foreground leading-[1.06]">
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

          {/* Right column: Staggered 3-column photo collage showing every hero image at its natural ratio */}
          <div className="lg:col-span-6">
            <div className="w-full max-w-[540px] mx-auto lg:ml-auto flex items-stretch gap-3 sm:gap-4">
              {left.length > 0 && (
                <div className="w-[31%] flex flex-col justify-between">
                  {left.map((item) => (
                    <CollageCard key={item.image.src} {...item} />
                  ))}
                </div>
              )}

              {center.length > 0 && (
                <div className="w-[42%] flex flex-col justify-center gap-3">
                  {center.map((item) => (
                    <CollageCard key={item.image.src} {...item} />
                  ))}
                </div>
              )}

              {right.length > 0 && (
                <div className="w-[27%] flex flex-col justify-between gap-3 sm:gap-3.5">
                  {right.map((item) => (
                    <CollageCard key={item.image.src} {...item} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
