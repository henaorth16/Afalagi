import {
  Eye,
  Globe,
  Lock,
  Printer,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";

const capabilities = [
  {
    title: "Searchable case directory",
    description:
      "Filter missing and found person reports by name, alias, city, region, or case number with fast pagination.",
    icon: Search,
  },
  {
    title: "Family grouping and contacts",
    description:
      "Link related relatives under one household profile and control whether family phone numbers appear publicly.",
    icon: Users,
  },
  {
    title: "Confidential sighting tips",
    description:
      "Community members can submit sightings anonymously or with contact details kept private to owners and moderators.",
    icon: Eye,
  },
  {
    title: "Printable QR posters",
    description:
      "Generate a high-contrast, print-ready poster for any case with a scannable QR code pointing to live updates.",
    icon: Printer,
  },
  {
    title: "Moderator verification",
    description:
      "Trusted authorities and moderators review pending reports, verify cases, and filter false sighting leads.",
    icon: ShieldCheck,
  },
  {
    title: "Owner controls and bilingual support",
    description:
      "Owner-only edit permissions, archived audit trails, and instant switching between English and Amharic.",
    icon: Globe,
  },
];

export default function Features() {
  return (
    <section className="py-16 sm:py-20 bg-background">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-medium text-primary">Capabilities</p>
              <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-foreground">
                Designed for clarity, trust, and speed
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                Every tool in Afalagi supports practical coordination between
                families, volunteers, and authorities.
              </p>
            </div>

            <div className="rounded-xl border border-border bg-secondary p-5 flex items-start gap-3">
              <Lock
                className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p className="text-sm font-medium text-foreground">
                  Family privacy by default
                </p>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Contact numbers are never published without explicit consent,
                  and every status change is recorded in the case timeline.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-xl border border-border bg-card divide-y divide-border">
            {capabilities.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="p-5 flex items-start gap-4">
                  <Icon
                    className="h-4 w-4 text-muted-foreground shrink-0 mt-1"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <h3 className="text-sm font-medium text-foreground">
                      {item.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
