import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { IMAGES } from "@/lib/constants";
import { useTranslation } from "@/i18n";
import LanguageSwitcher from "./LanguageSwitcher";
import { Link, useLocation } from "wouter";
import { Menu, X, LogOut, Shield } from "lucide-react";
import { useState } from "react";

function LoginButton({ variant }: { variant?: "desktop" | "mobile" }) {
  const { t } = useTranslation();

  if (variant === "mobile") {
    return (
      <Link href="/login" className="block px-3 py-2 rounded-md text-sm font-medium bg-[#8B1A1A] text-white text-center">
        {t.common.signIn}
      </Link>
    );
  }

  return (
    <Link href="/login">
      <Button size="sm" className="bg-[#8B1A1A] hover:bg-[#6B1414] text-white">
        {t.common.signIn}
      </Button>
    </Link>
  );
}

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { t } = useTranslation();

  const navLinks = [
    { href: "/", label: t.common.home },
    { href: "/news", label: t.common.news },
    { href: "/housing", label: t.common.housing },
    { href: "/jobs", label: t.common.jobs },
    { href: "/events", label: t.common.events },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-border shadow-sm">
      <div className="container flex items-center justify-between h-16">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <img src={IMAGES.logo} alt="VISA Adelaide" className="h-10 w-10 object-contain" />
          <div className="hidden sm:block">
            <span className="text-lg font-bold text-[#8B1A1A]">VISA</span>
            <span className="text-xs block text-muted-foreground leading-tight -mt-0.5">Adelaide</span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map(link => (
            <Link key={link.href} href={link.href}>
              <span className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                location === link.href
                  ? "bg-[#8B1A1A] text-white"
                  : "text-foreground hover:bg-[#FDF6E3] hover:text-[#8B1A1A]"
              }`}>
                {link.label}
              </span>
            </Link>
          ))}
        </nav>

        {/* Auth + Language */}
        <div className="hidden md:flex items-center gap-2">
          <LanguageSwitcher />
          {isAuthenticated ? (
            <>
              {user?.role === "admin" && (
                <Link href="/admin">
                  <Button variant="outline" size="sm" className="gap-1.5 border-[#8B1A1A] text-[#8B1A1A] hover:bg-[#8B1A1A] hover:text-white">
                    <Shield className="h-3.5 w-3.5" />
                    {t.common.admin}
                  </Button>
                </Link>
              )}
              <span className="text-sm text-muted-foreground">
                {user?.name || "User"}
              </span>
              <Button variant="ghost" size="sm" onClick={() => logout()} className="gap-1.5">
                <LogOut className="h-3.5 w-3.5" />
                {t.common.logout}
              </Button>
            </>
          ) : (
            <LoginButton variant="desktop" />
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="flex md:hidden items-center gap-1">
          <LanguageSwitcher compact />
          <button
            className="p-2 rounded-md hover:bg-muted"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-white">
          <nav className="container py-3 space-y-1">
            {navLinks.map(link => (
              <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)}>
                <span className={`block px-3 py-2 rounded-md text-sm font-medium ${
                  location === link.href
                    ? "bg-[#8B1A1A] text-white"
                    : "text-foreground hover:bg-[#FDF6E3]"
                }`}>
                  {link.label}
                </span>
              </Link>
            ))}
            <div className="pt-2 border-t border-border mt-2">
              {isAuthenticated ? (
                <>
                  {user?.role === "admin" && (
                    <Link href="/admin" onClick={() => setMobileOpen(false)}>
                      <span className="block px-3 py-2 rounded-md text-sm font-medium text-[#8B1A1A] hover:bg-[#FDF6E3]">
                        {t.navbar.adminDashboard}
                      </span>
                    </Link>
                  )}
                  <button
                    onClick={() => { logout(); setMobileOpen(false); }}
                    className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium text-foreground hover:bg-muted"
                  >
                    {t.common.logout} ({user?.name || "User"})
                  </button>
                </>
              ) : (
                <LoginButton variant="mobile" />
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
