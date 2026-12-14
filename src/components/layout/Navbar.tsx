"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { HeartHandshake, LogOut, Menu, Plus, X } from "lucide-react";
import { toast } from "sonner";
import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui/button";
import { signOut, useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t } = useLanguage();
  const { data: session, isPending } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/", label: t.nav.home },
    { href: "/missings", label: t.nav.directory },
    ...(session?.user
      ? [
          { href: "/families", label: t.nav.families },
          { href: "/dashboard", label: t.nav.dashboard },
        ]
      : []),
  ];

  async function handleSignOut() {
    await signOut({
      fetchOptions: {
        onSuccess: () => {
          queryClient.clear();
          toast.success("Signed out");
          setMobileOpen(false);
          router.push("/login");
          router.refresh();
        },
        onError: (ctx) => {
          toast.error(ctx.error?.message || "Sign out failed");
        },
      },
    });
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background print:hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="flex items-center gap-2 font-semibold text-base tracking-[-0.01em] text-foreground"
            onClick={() => setMobileOpen(false)}
          >
            <HeartHandshake
              className="h-5 w-5 text-primary"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span>Afalagi</span>
          </Link>

          {/* Desktop navigation */}
          <nav className="hidden md:flex items-center gap-6 text-sm">
            {navLinks.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "transition-colors duration-150 hover:text-foreground",
                    isActive
                      ? "text-foreground font-medium"
                      : "text-muted-foreground"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Desktop actions */}
        <div className="hidden md:flex items-center gap-3">
          <LanguageSwitcher />

          {isPending ? (
            <div className="h-9 w-24 rounded-lg bg-secondary border border-border" />
          ) : session?.user ? (
            <>
              <Button asChild size="sm">
                <Link href="/missings/new">
                  <Plus className="h-4 w-4" strokeWidth={1.5} />
                  {t.nav.reportMissing}
                </Link>
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleSignOut}
                type="button"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.5} />
                {t.nav.signOut}
              </Button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-2 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors duration-150"
              >
                {t.nav.login}
              </Link>
              <Button asChild size="sm" variant="outline">
                <Link href="/missings/new">{t.nav.reportMissing}</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/register">{t.nav.signup}</Link>
              </Button>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="flex items-center gap-2 md:hidden">
          <LanguageSwitcher />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" strokeWidth={1.5} />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.5} />
            )}
          </Button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-background px-4 py-4 space-y-4">
          <nav className="flex flex-col gap-1 text-sm">
            {navLinks.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "h-10 px-3 flex items-center rounded-lg transition-colors duration-150 hover:bg-secondary",
                    isActive
                      ? "bg-secondary text-foreground font-medium"
                      : "text-muted-foreground"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/missings/new"
              onClick={() => setMobileOpen(false)}
              className="h-10 px-3 flex items-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors duration-150"
            >
              {t.nav.reportMissing}
            </Link>
          </nav>

          <div className="pt-3 border-t border-border flex flex-col gap-2">
            {session?.user ? (
              <Button
                size="sm"
                variant="outline"
                className="w-full justify-start"
                onClick={handleSignOut}
                type="button"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.5} />
                {t.nav.signOut}
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button asChild size="sm" variant="outline" className="flex-1">
                  <Link href="/login" onClick={() => setMobileOpen(false)}>
                    {t.nav.login}
                  </Link>
                </Button>
                <Button asChild size="sm" className="flex-1">
                  <Link href="/register" onClick={() => setMobileOpen(false)}>
                    {t.nav.signup}
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
