import Link from "next/link";
import { HeartHandshake } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-secondary">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <HeartHandshake className="h-5 w-5 text-primary" />
            <span className="font-bold text-base text-foreground">Afalagi</span>
          </div>
          <p className="text-muted-foreground leading-relaxed">
            Reuniting families, empowering communities, and supporting
            authorities through trusted technology.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-foreground mb-3">Platform</h3>
          <ul className="space-y-2 text-muted-foreground">
            <li>
              <Link href="/" className="hover:text-primary transition-colors">
                Home
              </Link>
            </li>
            <li>
              <Link
                href="/missings"
                className="hover:text-primary transition-colors"
              >
                Missing & Found Directory
              </Link>
            </li>
            <li>
              <Link
                href="/missings/new"
                className="hover:text-primary transition-colors"
              >
                Report a Case
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-semibold text-foreground mb-3">Family Portal</h3>
          <ul className="space-y-2 text-muted-foreground">
            <li>
              <Link
                href="/dashboard"
                className="hover:text-primary transition-colors"
              >
                Dashboard
              </Link>
            </li>
            <li>
              <Link
                href="/families"
                className="hover:text-primary transition-colors"
              >
                Family Groups
              </Link>
            </li>
            <li>
              <Link
                href="/admin"
                className="hover:text-primary transition-colors"
              >
                Moderation Queue
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-semibold text-foreground mb-3">Account</h3>
          <ul className="space-y-2 text-muted-foreground">
            <li>
              <Link
                href="/login"
                className="hover:text-primary transition-colors"
              >
                Log In
              </Link>
            </li>
            <li>
              <Link
                href="/register"
                className="hover:text-primary transition-colors"
              >
                Create Account
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Afalagi — Community Missing Persons &
        Family Reunification.
      </div>
    </footer>
  );
}
