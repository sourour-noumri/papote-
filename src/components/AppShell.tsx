"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Flame, Home, PlusCircle, ShieldCheck, User } from "lucide-react";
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
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FDF2F6] px-6 text-center">
        <span className="font-editorial text-4xl font-bold italic text-[#C2185B]">Papote</span>
        <p className="mt-2 text-xs text-[#6E4F68]">Chargement de ton magazine...</p>
      </div>
    );
  }

  const navItems = [
    { href: "/", label: "Une", icon: Home },
    { href: "/tendances", label: "Tendances", icon: Flame },
    { href: "/publier", label: "Publier", icon: PlusCircle, highlight: true },
    {
      href: "/notifications",
      label: "Notifs",
      icon: Bell,
      badge: unreadNotificationsCount,
    },
    {
      href: currentUser ? `/profil/${currentUser.username}` : "/connexion",
      label: "Profil",
      icon: User,
    },
  ];

  return (
    <div className="min-h-screen bg-[#FDF2F6]">
      {/* Barre supérieure compacte */}
      <header className="sticky top-0 z-40 border-b border-[#C2185B]/15 bg-[#FFFAFB]/92 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-lg items-center justify-between px-4">
          <Link href="/" className="flex items-baseline gap-2">
            <span className="font-editorial text-2xl font-bold italic tracking-tight text-[#C2185B]">
              Papote
            </span>
            <span className="hidden text-[10px] font-semibold uppercase tracking-[0.2em] text-[#4A1942]/70 sm:inline">
              Magazine
            </span>
          </Link>

          <div className="flex items-center gap-2">
            {currentUser?.isAdmin && (
              <Link
                href="/admin"
                className="flex items-center gap-1 rounded-full bg-[#4A1942] px-2.5 py-1 text-[11px] font-medium text-[#FDF2F6] transition hover:bg-[#6A285F]"
                title="Espace modération"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Admin</span>
              </Link>
            )}
            <Link
              href="/regles"
              className="rounded-full border border-[#C2185B]/20 bg-[#FDF2F6] px-2.5 py-1 text-[11px] font-medium text-[#4A1942] transition hover:border-[#C2185B]/40"
            >
              Règles
            </Link>
            {currentUser ? (
              <Link
                href={`/profil/${currentUser.username}`}
                className="h-8 w-8 overflow-hidden rounded-full ring-2 ring-[#C2185B]/30"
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
                className="rounded-full bg-[#C2185B] px-3 py-1 text-xs font-semibold text-white transition hover:bg-[#9C144A]"
              >
                Connexion
              </Link>
            )}
          </div>
        </div>
        {mode === "demo" && (
          <div className="bg-[#4A1942] px-4 py-1 text-center text-[11px] text-[#FCE4EC]">
            Mode aperçu interactif (temps réel inter-onglets). Ajoute tes clés Supabase dans{" "}
            <code className="rounded bg-white/15 px-1">.env.local</code> pour le cloud.
          </div>
        )}
      </header>

      {/* Contenu principal mobile-first */}
      <main className="mx-auto max-w-lg px-3.5 pt-4 pb-safe">{children}</main>

      {/* Barre de navigation fixe en bas */}
      <nav
        aria-label="Navigation principale"
        className="fixed right-0 bottom-0 left-0 z-50 border-t border-[#C2185B]/15 bg-[#FFFAFB]/95 backdrop-blur-lg"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 items-center px-1 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))]">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href.split("/").slice(0, 2).join("/") || item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-medium transition ${
                  item.highlight
                    ? "text-[#C2185B]"
                    : isActive
                    ? "text-[#4A1942]"
                    : "text-[#6E4F68]"
                }`}
              >
                <span className="relative flex items-center justify-center">
                  <Icon
                    className={
                      item.highlight
                        ? "h-7 w-7 fill-[#C2185B] text-white drop-shadow-sm"
                        : `h-5 w-5 ${isActive ? "stroke-[2.4]" : "stroke-[1.9]"}`
                    }
                  />
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C2185B] px-1 text-[9px] font-bold text-white">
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
