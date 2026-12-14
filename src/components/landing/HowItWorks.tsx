"use client";

import { Eye, FilePlus2, QrCode } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";

const STEP_ICONS = [FilePlus2, QrCode, Eye];

export default function HowItWorks() {
  const { t } = useLanguage();

  return (
    <section className="bg-secondary border-b border-border py-14 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            {t.howItWorks.eyebrow}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            {t.howItWorks.title}
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground">
            {t.howItWorks.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {t.howItWorks.steps.map((step, index) => {
            const Icon = STEP_ICONS[index] ?? FilePlus2;
            return (
              <div
                key={step.title}
                className="rounded-xl border border-border bg-card p-6 space-y-3"
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-primary-border bg-primary-light text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-foreground">
                  {step.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
