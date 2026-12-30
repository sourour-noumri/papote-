"use client";

import React, { Suspense, useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Crown, Sparkles } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PostCard } from "@/components/PostCard";
import { usePapote } from "@/components/PapoteProvider";
import { CATEGORIES, MAGAZINE_ISSUE } from "@/lib/constants";

function HomeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeSlug = searchParams.get("rubrique") || "toutes";
  const { state, visiblePosts, featuredWeeklyLook, getProfile } = usePapote();

  const filteredPosts = useMemo(() => {
    if (activeSlug === "toutes") return visiblePosts;
    return visiblePosts.filter((p) => p.categorySlug === activeSlug);
  }, [visiblePosts, activeSlug]);

  const weeklyAuthor = featuredWeeklyLook ? getProfile(featuredWeeklyLook.authorId) : null;

  const setRubrique = (slug: string) => {
    if (slug === "toutes") router.push("/", { scroll: false });
    else router.push(`/?rubrique=${slug}`, { scroll: false });
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* COUVERTURE MAGAZINE — Épurée, haute lisibilité façon presse féminine */}
        <section className="mag-card overflow-hidden rounded-[26px] bg-white">
          {/* Bandeau éditorial du numéro */}
          <div className="flex items-center justify-between border-b border-[#EDE0E6] px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#665061]">
            <span className="text-[#B81457]">{MAGAZINE_ISSUE.number}</span>
            <span>{MAGAZINE_ISSUE.monthLabel}</span>
          </div>

          {/* Photo pleine largeur sans encombrement sur le visage */}
          <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F6E6ED]">
            <img
              src="/images/cover.jpg"
              alt="Couverture du magazine Papote"
              className="h-full w-full object-cover object-top"
            />
            <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-[#1D0C19]/55 via-[#1D0C19]/20 to-transparent pt-5 pb-14 text-center">
              <h1 className="font-editorial text-[4.1rem] leading-[0.9] font-bold italic tracking-tight text-white drop-shadow-[0_4px_16px_rgba(29,12,25,0.4)] sm:text-[4.6rem]">
                Papote
              </h1>
              <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.3em] text-white/90">
                Beauté · Mode · Vie de copines
              </p>
            </div>
          </div>

          {/* Cartouche éditorial blanc très lisible sous la photo */}
          <div className="px-5 pt-5 pb-5">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#B81457]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{MAGAZINE_ISSUE.seasonLine}</span>
            </div>
            <h2 className="font-editorial mt-2 text-[1.9rem] leading-[1.12] font-bold tracking-tight text-[#1D0C19]">
              {MAGAZINE_ISSUE.coverTitle}
            </h2>
            <p className="mt-2.5 text-[15px] leading-[1.55] text-[#553F50]">
              {MAGAZINE_ISSUE.coverSubtitle}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <Link
                href="/publier"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#B81457] px-5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-[#910E44]"
              >
                Publier un post
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#rubriques"
                className="inline-flex items-center rounded-full border border-[#EDE0E6] bg-[#FCF7F9] px-4 py-2.5 text-[13px] font-semibold text-[#1D0C19] transition hover:border-[#B81457]/35"
              >
                Voir le sommaire
              </a>
            </div>
          </div>
        </section>

        {/* RAIL STORIES / RUBRIQUES façon réseau social moderne */}
        <section id="rubriques" className="space-y-3">
          <div className="flex items-baseline justify-between px-1">
            <h2 className="font-editorial text-[22px] font-bold text-[#1D0C19]">
              Rubriques
            </h2>
            {activeSlug !== "toutes" ? (
              <button
                type="button"
                onClick={() => setRubrique("toutes")}
                className="text-xs font-semibold text-[#B81457] hover:underline"
              >
                Afficher tout
              </button>
            ) : (
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#665061]">
                9 thèmes
              </span>
            )}
          </div>

          <div className="no-scrollbar flex gap-2.5 overflow-x-auto px-0.5 pb-1">
            <button
              type="button"
              onClick={() => setRubrique("toutes")}
              className="group flex shrink-0 flex-col items-center gap-1.5"
            >
              <span
                className={`flex h-14 w-14 items-center justify-center rounded-2xl border text-lg font-bold transition ${
                  activeSlug === "toutes"
                    ? "border-[#1D0C19] bg-[#1D0C19] text-white shadow-sm"
                    : "border-[#EDE0E6] bg-white text-[#1D0C19] group-hover:border-[#B81457]/40"
                }`}
              >
                ✦
              </span>
              <span
                className={`text-[11px] ${
                  activeSlug === "toutes" ? "font-bold text-[#1D0C19]" : "font-medium text-[#665061]"
                }`}
              >
                Tout
              </span>
            </button>

            {CATEGORIES.map((cat) => {
              const selected = activeSlug === cat.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setRubrique(cat.slug)}
                  className="group flex shrink-0 flex-col items-center gap-1.5"
                >
                  <span
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl border text-[22px] transition ${
                      selected
                        ? "border-[#B81457] bg-[#B81457] text-white shadow-sm ring-2 ring-[#B81457]/25"
                        : "border-[#EDE0E6] bg-white group-hover:border-[#B81457]/40"
                    }`}
                  >
                    {cat.emoji}
                  </span>
                  <span
                    className={`max-w-[70px] truncate text-[11px] ${
                      selected ? "font-bold text-[#B81457]" : "font-medium text-[#665061]"
                    }`}
                  >
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* DÉFI DE LA SEMAINE — Sobre & élégant */}
        {state.challenge.isActive && (
          <section className="rounded-[24px] bg-[#34112E] p-5 text-white">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F2B6CE]">
                  Défi de la semaine · {state.challenge.hashtag}
                </p>
                <h3 className="font-editorial mt-1.5 text-[22px] leading-snug font-bold">
                  {state.challenge.title}
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/80">
                  {state.challenge.description}
                </p>
              </div>
              <Link
                href="/publier?defi=1"
                className="shrink-0 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#34112E] transition hover:bg-[#FCF7F9]"
              >
                Participer
              </Link>
            </div>
          </section>
        )}

        {/* LOOK DE LA SEMAINE */}
        {featuredWeeklyLook && weeklyAuthor && (
          <section className="mag-card overflow-hidden rounded-[24px]">
            <Link
              href={`/post/${featuredWeeklyLook.id}`}
              className="flex items-center gap-4 p-4 transition hover:bg-[#FCF7F9]"
            >
              {featuredWeeklyLook.mediaUrls[0] && (
                <img
                  src={featuredWeeklyLook.mediaUrls[0]}
                  alt={featuredWeeklyLook.title}
                  className="h-24 w-20 shrink-0 rounded-2xl object-cover"
                />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#B81457]">
                  <Crown className="h-3.5 w-3.5" />
                  <span>Look de la semaine</span>
                </div>
                <h3 className="font-editorial mt-1 text-[19px] leading-tight font-bold text-[#1D0C19]">
                  {featuredWeeklyLook.title}
                </h3>
                <p className="mt-1 text-[12px] font-medium text-[#665061]">
                  Par <strong className="text-[#1D0C19]">{weeklyAuthor.displayName}</strong> · Avec son accord
                </p>
              </div>
            </Link>
          </section>
        )}

        {/* FIL SOCIAL DES COPINES */}
        <section className="space-y-4">
          <div className="editorial-rule" />
          <div className="flex items-baseline justify-between px-1">
            <h2 className="font-editorial text-[24px] font-bold text-[#1D0C19]">
              {activeSlug === "toutes"
                ? "Fil des copines"
                : CATEGORIES.find((c) => c.slug === activeSlug)?.label ?? "Articles"}
            </h2>
            <span className="text-xs font-medium text-[#665061]">
              {filteredPosts.length} post{filteredPosts.length > 1 ? "s" : ""}
            </span>
          </div>

          {filteredPosts.length === 0 ? (
            <div className="mag-card rounded-[24px] p-10 text-center">
              <p className="font-editorial text-2xl font-bold text-[#1D0C19]">
                Encore calme par ici
              </p>
              <p className="mt-2 text-sm text-[#665061]">
                Lance la conversation dans cette rubrique avec ton premier post !
              </p>
              <Link
                href={`/publier?rubrique=${activeSlug}`}
                className="mt-5 inline-flex rounded-full bg-[#B81457] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#910E44]"
              >
                Publier maintenant
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              {filteredPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FCF7F9] text-sm text-[#34112E]">
          Chargement de Papote...
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
