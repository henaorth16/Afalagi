"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  HeartHandshake,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  Users,
  X,
} from "lucide-react";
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
  ];

  async function handleSignOut() {
    await signOut({
      fetchOptions: {
        onSuccess: () => {
          queryClient.clear();
          toast.success("Signed out.");
          setMobileOpen(false);
          router.push("/login");
          router.refresh();
        },
        onError: (ctx) => {
          toast.error(ctx.error?.message || "Sign out failed.");
        },
      },
    });
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md print:hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2 font-bold text-lg tracking-tight"
          onClick={() => setMobileOpen(false)}
        >
          <HeartHandshake className="h-6 w-6 text-primary" />
          <span>Afalagi</span>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden md:flex items-center gap-6 text-sm">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "transition-colors hover:text-primary",
                pathname === link.href
                  ? "text-primary font-medium"
                  : "text-muted-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden md:flex items-center gap-2">
          <LanguageSwitcher />

          <Button asChild size="sm" variant="outline">
            <Link href="/missings/new">
              <PlusCircle className="h-4 w-4" />
              {t.nav.reportMissing}
            </Link>
          </Button>

          {isPending ? (
            <div className="h-8 w-24 rounded-md bg-muted animate-pulse" />
          ) : session?.user ? (
            <>
              <Button asChild size="sm" variant="ghost">
                <Link href="/families">
                  <Users className="h-4 w-4" />
                  {t.nav.families}
                </Link>
              </Button>
              <Button asChild size="sm" variant="ghost">
                <Link href="/dashboard">
                  <LayoutDashboard className="h-4 w-4" />
                  {t.nav.dashboard}
                </Link>
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={handleSignOut}
                type="button"
              >
                <LogOut className="h-4 w-4" />
                {t.nav.signOut}
              </Button>
            </>
          ) : (
            <>
              <Button asChild size="sm" variant="ghost">
                <Link href="/login">{t.nav.login}</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/register">{t.nav.signup}</Link>
              </Button>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="flex items-center gap-1 md:hidden">
          <LanguageSwitcher />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </Button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-background px-4 py-4 space-y-3">
          <nav className="flex flex-col gap-2 text-sm">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "py-2 px-2 rounded-md transition-colors hover:bg-muted",
                  pathname === link.href
                    ? "text-primary font-medium"
                    : "text-muted-foreground"
                )}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/missings/new"
              onClick={() => setMobileOpen(false)}
              className="py-2 px-2 rounded-md text-muted-foreground hover:bg-muted hover:text-primary"
            >
              {t.nav.reportMissing}
            </Link>
          </nav>

          <div className="pt-2 border-t border-border flex flex-col gap-2">
            {session?.user ? (
              <>
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="w-full justify-start"
                >
                  <Link href="/families" onClick={() => setMobileOpen(false)}>
                    <Users className="h-4 w-4" />
                    {t.nav.families}
                  </Link>
                </Button>
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="w-full justify-start"
                >
                  <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
                    <LayoutDashboard className="h-4 w-4" />
                    {t.nav.dashboard}
                  </Link>
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  className="w-full justify-start"
                  onClick={handleSignOut}
                  type="button"
                >
                  <LogOut className="h-4 w-4" />
                  {t.nav.signOut}
                </Button>
              </>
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
