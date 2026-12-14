import {
  Eye,
  Globe,
  Lock,
  Printer,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const capabilities = [
  {
    title: "Searchable Case Directory",
    description:
      "Filter missing and found person reports by name, alias, city, region, or case number with fast pagination.",
    icon: Search,
  },
  {
    title: "Family Grouping & Contacts",
    description:
      "Link related relatives under one household profile and choose whether family phone numbers appear publicly.",
    icon: Users,
  },
  {
    title: "Confidential Sighting Tips",
    description:
      "Community members can report sightings anonymously or with contact info kept private to case owners and moderators.",
    icon: Eye,
  },
  {
    title: "Printable QR Posters",
    description:
      "Generate a clean, print-ready poster for any case with a scannable QR code pointing straight to live updates.",
    icon: Printer,
  },
  {
    title: "Moderator Verification",
    description:
      "Trusted authorities and moderators review pending reports, verify cases, and filter false sighting leads.",
    icon: ShieldCheck,
  },
  {
    title: "Privacy & Bilingual Ready",
    description:
      "Owner-only edit controls, soft-delete audit trails, and instant switching between English and Amharic.",
    icon: Globe,
  },
];

export default function Features() {
  return (
    <section className="py-14 sm:py-16 bg-background">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Platform Capabilities
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Designed for clarity, trust, and speed
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground">
            Every tool in Afalagi supports real-world coordination between
            families, communities, and authorities.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {capabilities.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} className="gap-3 py-5">
                <CardHeader className="flex flex-row items-center gap-3 pb-0">
                  <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-primary-border bg-primary-light text-primary">
                    <Icon className="h-4 w-4" />
                  </div>
                  <CardTitle className="text-base">{item.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="rounded-xl border border-border bg-secondary p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Lock className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-foreground">
                Built with family privacy first
              </p>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Contact numbers are never published without explicit consent, and
                every status change is recorded in the case timeline.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
