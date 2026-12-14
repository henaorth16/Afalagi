export type Locale = "en" | "am";

export interface Dictionary {
  nav: {
    home: string;
    directory: string;
    reportMissing: string;
    families: string;
    dashboard: string;
    login: string;
    signup: string;
    signOut: string;
  };
  hero: {
    badge: string;
    titlePrefix: string;
    titleSuffix: string;
    subtitle: string;
    searchPlaceholder: string;
    searchButton: string;
    reportCta: string;
    browseCta: string;
    activeLabel: string;
    reunitedLabel: string;
    sightingsLabel: string;
  };
  howItWorks: {
    eyebrow: string;
    title: string;
    subtitle: string;
    steps: Array<{ title: string; description: string }>;
  };
  common: {
    languageLabel: string;
  };
}

export const dictionaries: Record<Locale, Dictionary> = {
  en: {
    nav: {
      home: "Home",
      directory: "Directory",
      reportMissing: "Report Missing",
      families: "Families",
      dashboard: "Dashboard",
      login: "Log In",
      signup: "Sign Up",
      signOut: "Sign Out",
    },
    hero: {
      badge: "Community Missing Persons & Family Reunification",
      titlePrefix: "Find the missing",
      titleSuffix: "Reunite families safely",
      subtitle:
        "Afalagi helps families, volunteers, and local authorities publish verified missing-person reports, share printable QR posters, and coordinate community sightings in one place.",
      searchPlaceholder: "Search name, city, region, or case number",
      searchButton: "Search",
      reportCta: "Report a missing person",
      browseCta: "Browse directory",
      activeLabel: "Active cases",
      reunitedLabel: "Found & reunited",
      sightingsLabel: "Sightings logged",
    },
    howItWorks: {
      eyebrow: "How it works",
      title: "Three steps to coordinate a search",
      subtitle:
        "Structured for clarity under pressure so families and communities can act without delay",
      steps: [
        {
          title: "Submit a case report",
          description:
            "Add photos, identifying details, last-seen location, and optional public or private family contact numbers.",
        },
        {
          title: "Search and share QR posters",
          description:
            "Filter active reports by region or print a high-contrast poster with a QR code pointing to live case updates.",
        },
        {
          title: "Verify sightings safely",
          description:
            "Community members submit confidential sighting leads while case owners and moderators review and update status.",
        },
      ],
    },
    common: {
      languageLabel: "አማ",
    },
  },
  am: {
    nav: {
      home: "መነሻ",
      directory: "ማውጫ",
      reportMissing: "የጠፋ ሰው አሳውቅ",
      families: "ቤተሰቦች",
      dashboard: "ዳሽቦርድ",
      login: "ግባ",
      signup: "ተመዝገብ",
      signOut: "ውጣ",
    },
    hero: {
      badge: "የጠፉ ሰዎችን መፈለጊያና ቤተሰብን ማገናኛ መድረክ",
      titlePrefix: "የጠፉትን እናግኝ",
      titleSuffix: "ቤተሰብን በሰላም እናገናኝ",
      subtitle:
        "አፈላጊ ቤተሰቦች፣ በጎ ፈቃደኞች እና ባለስልጣናት የተረጋገጡ የጠፉ ሰዎች መረጃዎችን እንዲያጋሩ፣ QR ፖስተሮችን እንዲያትሙ እና የማህበረሰብ ጥቆማዎችን በአንድ ቦታ እንዲያስተባብሩ ያግዛል።",
      searchPlaceholder: "በስም፣ ከተማ፣ ክልል ወይም መዝገብ ቁጥር ይፈልጉ",
      searchButton: "ፈልግ",
      reportCta: "የጠፋ ሰው አሳውቅ",
      browseCta: "ማውጫውን ይመልከቱ",
      activeLabel: "በፍለጋ ላይ ያሉ",
      reunitedLabel: "የተገኙና የተገናኙ",
      sightingsLabel: "የማህበረሰብ ጥቆማዎች",
    },
    howItWorks: {
      eyebrow: "እንዴት ይሰራል",
      title: "ፍለጋውን ለማስተባበር ሶስት ደረጃዎች",
      subtitle: "ቤተሰቦች እና ማህበረሰቡ በፍጥነት እርምጃ እንዲወስዱ በግልጽ የተዘጋጀ",
      steps: [
        {
          title: "የጠፋ ሰው ሪፖርት ያስገቡ",
          description:
            "ፎቶዎችን፣ መለያ ምልክቶችን፣ መጨረሻ የታዩበትን ቦታ እና የቤተሰብ ስልክ መረጃን ያካትቱ።",
        },
        {
          title: "ይፈልጉ እና QR ፖስተር ያትሙ",
          description:
            "ሪፖርቶችን በክልል ይፈልጉ ወይም ወደ ቀጥታ መረጃ የሚወስድ QR ኮድ ያለው ፖስተር ያትሙ።",
        },
        {
          title: "ጥቆማዎችን በጥንቃቄ ያረጋግጡ",
          description:
            "ማህበረሰቡ ሚስጥራዊ የእይታ ጥቆማዎችን ይልካል፤ ባለቤቶችና አስተባባሪዎች መረጃውን ያረጋግጣሉ።",
        },
      ],
    },
    common: {
      languageLabel: "EN",
    },
  },
};
