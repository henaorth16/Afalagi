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
      titlePrefix: "Find the missing.",
      titleSuffix: "Reunite families safely.",
      subtitle:
        "Afalagi helps families, volunteers, and local authorities publish verified missing-person reports, share printable QR posters, and coordinate community sightings in one trusted place.",
      searchPlaceholder: "Search by name, city, region, or case number...",
      searchButton: "Search Cases",
      reportCta: "Report a Missing Person",
      browseCta: "Browse Directory",
      activeLabel: "Active Cases",
      reunitedLabel: "Found & Reunited",
      sightingsLabel: "Community Sightings",
    },
    howItWorks: {
      eyebrow: "How It Works",
      title: "Three simple steps to mobilize a search",
      subtitle:
        "Built for clarity under stress so families and communities can act quickly.",
      steps: [
        {
          title: "1. Submit a Case Report",
          description:
            "Share photos, physical details, last-seen location, and optional public or private family contact information.",
        },
        {
          title: "2. Search & Share QR Posters",
          description:
            "Anyone can search active reports by region or print a high-contrast poster with a QR code linking to live updates.",
        },
        {
          title: "3. Coordinate Sightings Safely",
          description:
            "Community members submit confidential sighting tips while owners and moderators verify leads and update case status.",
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
      titlePrefix: "የጠፉትን እናግኝ።",
      titleSuffix: "ቤተሰብን በሰላም እናገናኝ።",
      subtitle:
        "አፈላጊ ቤተሰቦች፣ በጎ ፈቃደኞች እና ባለስልጣናት የተረጋገጡ የጠፉ ሰዎች መረጃዎችን እንዲያጋሩ፣ QR ፖስተሮችን እንዲያትሙ እና የማህበረሰብ ጥቆማዎችን በአንድ ቦታ እንዲያስተባብሩ ያግዛል።",
      searchPlaceholder: "በስም፣ በከተማ፣ በክልል ወይም በመዝገብ ቁጥር ይፈልጉ...",
      searchButton: "ፈልግ",
      reportCta: "የጠፋ ሰው አሳውቅ",
      browseCta: "ማውጫውን ይመልከቱ",
      activeLabel: "በፍለጋ ላይ ያሉ",
      reunitedLabel: "የተገኙና የተገናኙ",
      sightingsLabel: "የማህበረሰብ ጥቆማዎች",
    },
    howItWorks: {
      eyebrow: "እንዴት ይሰራል",
      title: "ፍለጋውን በቀላሉ ለመጀመር ሶስት ደረጃዎች",
      subtitle: "ቤተሰቦች እና ማህበረሰቡ በፍጥነት እርምጃ እንዲወስዱ በግልጽ የተዘጋጀ።",
      steps: [
        {
          title: "1. የጠፋ ሰው ሪፖርት ያስገቡ",
          description:
            "ፎቶዎችን፣ መለያ ምልክቶችን፣ መጨረሻ የታዩበትን ቦታ እና የቤተሰብ ስልክ መረጃን ያካትቱ።",
        },
        {
          title: "2. ይፈልጉ እና QR ፖስተር ያትሙ",
          description:
            "ሪፖርቶችን በክልል ይፈልጉ ወይም ወደ ቀጥታ መረጃ የሚወስድ QR ኮድ ያለው ፖስተር ያትሙ።",
        },
        {
          title: "3. ጥቆማዎችን በጥንቃቄ ያስተባብሩ",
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
