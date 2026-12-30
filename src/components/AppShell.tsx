"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Flame, Home, Plus, ShieldCheck, User } from "lucide-react";
import { usePapote } from "./PapoteProvider";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, ready, unreadNotificationsCount, mode } = usePapote();

  const isPublicRoute = pathname === "/connexion" || pathname === "/regles";

  useEffect(() => {
    if (ready && !currentUser && !isPublicRoute) {
      router.replace("/connexion");
    }
  }, [ready, currentUser, isPublicRoute, router]);

  if (!ready || (!currentUser && !isPublicRoute)) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FCF7F9] px-6 text-center">
        <span className="font-editorial text-5xl font-bold italic tracking-tight text-[#B81457]">
          Papote
        </span>
        <span className="mt-2 h-px w-12 bg-[#B81457]/30" />
        <p className="mt-3 text-xs font-medium uppercase tracking-[0.22em] text-[#665061]">
          Chargement du numéro
        </p>
      </div>
    );
  }

  const navItems = [
    { href: "/", label: "Une", icon: Home },
    { href: "/tendances", label: "Tendances", icon: Flame },
    { href: "/publier", label: "Publier", icon: Plus, primary: true },
    {
      href: "/notifications",
      label: "Activité",
      icon: Bell,
      badge: unreadNotificationsCount,
    },
    {
      href: currentUser ? `/profil/${encodeURIComponent(currentUser.username)}` : "/connexion",
      label: "Profil",
      icon: User,
    },
  ];

  return (
    <div className="min-h-screen bg-[#FCF7F9] text-[#1D0C19]">
      {/* Barre supérieure éditoriale minimaliste */}
      <header className="sticky top-0 z-40 border-b border-[#EDE0E6] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[540px] items-center justify-between px-4">
          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="font-editorial text-[26px] leading-none font-bold italic tracking-tight text-[#B81457]"
            >
              Papote
            </Link>
            <span className="hidden h-3.5 w-px bg-[#EDE0E6] sm:block" />
            <span className="hidden text-[10px] font-semibold uppercase tracking-[0.22em] text-[#665061] sm:block">
              Le Mag
            </span>
          </div>

          <div className="flex items-center gap-2">
            {currentUser?.isAdmin && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1 rounded-full bg-[#34112E] px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#59264F]"
                title="Espace modération"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Admin</span>
              </Link>
            )}
            <Link
              href="/regles"
              className="rounded-full px-2.5 py-1.5 text-[12px] font-medium text-[#665061] transition hover:bg-[#FCF7F9] hover:text-[#1D0C19]"
            >
              Règles
            </Link>
            {currentUser ? (
              <Link
                href={`/profil/${encodeURIComponent(currentUser.username)}`}
                className="h-8 w-8 overflow-hidden rounded-full border border-[#EDE0E6] ring-2 ring-[#B81457]/15 transition hover:ring-[#B81457]/40"
                title={currentUser.displayName}
              >
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.displayName}
                  className="h-full w-full object-cover"
                />
              </Link>
            ) : (
              <Link
                href="/connexion"
                className="rounded-full bg-[#B81457] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#910E44]"
              >
                Connexion
              </Link>
            )}
          </div>
        </div>
        {mode === "demo" && (
          <div className="border-t border-[#34112E]/10 bg-[#34112E] px-4 py-1 text-center text-[11px] font-medium text-[#F6E6ED]">
            Mode aperçu local · Connecte Supabase dans <code className="rounded bg-white/15 px-1">.env.local</code>
          </div>
        )}
      </header>

      {/* Colonne centrale aérée façon réseau social & magazine */}
      <main className="mx-auto max-w-[540px] px-3 pt-4 pb-safe sm:px-4">{children}</main>

      {/* Barre de navigation inférieure claire et élégante */}
      <nav
        aria-label="Navigation principale"
        className="fixed right-0 bottom-0 left-0 z-50 border-t border-[#EDE0E6] bg-white/95 backdrop-blur-lg"
      >
        <div className="mx-auto grid max-w-[540px] grid-cols-5 items-center px-2 pt-1.5 pb-[calc(0.45rem+env(safe-area-inset-bottom,0px))]">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href.split("/").slice(0, 2).join("/") || item.href);

            if (item.primary) {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-label={item.label}
                  className="flex flex-col items-center justify-center py-0.5"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#B81457] text-white shadow-sm transition hover:bg-[#910E44] active:scale-95">
                    <Icon className="h-5 w-5 stroke-[2.4]" />
                  </span>
                </Link>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex flex-col items-center justify-center gap-0.5 py-1 text-[11px] transition ${
                  isActive ? "font-semibold text-[#1D0C19]" : "font-medium text-[#665061]"
                }`}
              >
                <span className="relative flex items-center justify-center">
                  <Icon
                    className={`h-[21px] w-[21px] ${
                      isActive ? "stroke-[2.3] text-[#B81457]" : "stroke-[1.75]"
                    }`}
                  />
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#B81457] px-1 text-[9px] font-bold text-white ring-2 ring-white">
                      {item.badge > 9 ? "9+" : item.badge}
                    </span>
                  )}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
