"use client";

import { Eye, FilePlus2, QrCode } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";

const STEP_ICONS = [FilePlus2, QrCode, Eye];

export default function HowItWorks() {
  const { t } = useLanguage();

  return (
    <section className="bg-secondary border-b border-border py-16 sm:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-medium text-primary">
            {t.howItWorks.eyebrow}
          </p>
          <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-foreground">
            {t.howItWorks.title}
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground">
            {t.howItWorks.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {t.howItWorks.steps.map((step, index) => {
            const Icon = STEP_ICONS[index] ?? FilePlus2;
            const stepNumber = String(index + 1).padStart(2, "0");
            return (
              <div
                key={step.title}
                className="rounded-xl border border-border bg-card p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-muted-foreground tabular-nums">
                    {stepNumber}
                  </span>
                  <Icon
                    className="h-4 w-4 text-muted-foreground"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </div>
                <div className="space-y-2">
                  <h3 className="text-base font-medium text-foreground">
                    {step.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
