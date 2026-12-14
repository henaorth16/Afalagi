"use client";

import { Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/providers/LanguageProvider";

export default function LanguageSwitcher() {
  const { locale, toggleLocale, t } = useLanguage();

  return (
    <Button
      type="button"
      size="sm"
      variant="ghost"
      className="text-muted-foreground hover:text-foreground"
      onClick={toggleLocale}
      aria-label={
        locale === "en" ? "Switch language to Amharic" : "Switch language to English"
      }
      title={locale === "en" ? "አማርኛ" : "English"}
    >
      <Globe className="h-4 w-4" strokeWidth={1.5} />
      <span>{t.common.languageLabel}</span>
    </Button>
  );
}
