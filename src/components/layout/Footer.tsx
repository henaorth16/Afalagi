import Link from "next/link";
import { HeartHandshake } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-secondary">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <HeartHandshake
              className="h-4 w-4 text-primary"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span className="font-semibold text-base tracking-[-0.01em] text-foreground">
              Afalagi
            </span>
          </div>
          <p className="text-muted-foreground leading-relaxed">
            Reuniting families, coordinating community search efforts, and
            supporting verified case resolution.
          </p>
        </div>

        <div>
          <h3 className="font-medium text-foreground mb-3">Platform</h3>
          <ul className="space-y-2 text-muted-foreground">
            <li>
              <Link href="/" className="hover:text-foreground transition-colors duration-150">
                Home
              </Link>
            </li>
            <li>
              <Link
                href="/missings"
                className="hover:text-foreground transition-colors duration-150"
              >
                Missing & Found Directory
              </Link>
            </li>
            <li>
              <Link
                href="/missings/new"
                className="hover:text-foreground transition-colors duration-150"
              >
                Report a case
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-medium text-foreground mb-3">Family portal</h3>
          <ul className="space-y-2 text-muted-foreground">
            <li>
              <Link
                href="/dashboard"
                className="hover:text-foreground transition-colors duration-150"
              >
                Dashboard
              </Link>
            </li>
            <li>
              <Link
                href="/families"
                className="hover:text-foreground transition-colors duration-150"
              >
                Family groups
              </Link>
            </li>
            <li>
              <Link
                href="/admin"
                className="hover:text-foreground transition-colors duration-150"
              >
                Moderation queue
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-medium text-foreground mb-3">Account</h3>
          <ul className="space-y-2 text-muted-foreground">
            <li>
              <Link
                href="/login"
                className="hover:text-foreground transition-colors duration-150"
              >
                Log in
              </Link>
            </li>
            <li>
              <Link
                href="/register"
                className="hover:text-foreground transition-colors duration-150"
              >
                Create account
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground tabular-nums">
        © {new Date().getFullYear()} Afalagi — Community Missing Persons &
        Family Reunification
      </div>
    </footer>
  );
}
