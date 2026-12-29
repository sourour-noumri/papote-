"use client";

import React, { Suspense, useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Crown, Sparkles, ArrowRight } from "lucide-react";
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
        {/* COUVERTURE MAGAZINE */}
        <section className="relative overflow-hidden rounded-[2rem] border border-[#C2185B]/20 bg-[#4A1942] shadow-[0_18px_45px_-20px_rgba(74,25,66,0.55)]">
          <div className="relative aspect-[3/4] w-full">
            <img
              src="/images/cover.jpg"
              alt="Couverture du magazine Papote"
              className="h-full w-full object-cover object-top"
            />
            {/* Dégradés éditoriaux pour lisibilité parfaite */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#4A1942]/75 via-transparent to-[#4A1942]/92" />

            {/* Bandeau numéro du mois */}
            <div className="absolute top-3.5 right-4 left-4 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FCE4EC]">
              <span>{MAGAZINE_ISSUE.number}</span>
              <span>{MAGAZINE_ISSUE.monthLabel}</span>
            </div>

            {/* Grand titre masthead Bodoni Moda */}
            <div className="absolute top-8 right-0 left-0 text-center">
              <h1 className="font-editorial text-[4.4rem] leading-none font-bold italic tracking-tight text-[#FDF2F6] drop-shadow-[0_4px_18px_rgba(74,25,66,0.65)] sm:text-[5rem]">
                Papote
              </h1>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#F8BBD0]">
                Le magazine beauté des copines
              </p>
            </div>

            {/* Gros titres en bas de couverture */}
            <div className="absolute right-4 bottom-5 left-4 text-left text-[#FDF2F6]">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#C2185B] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-white shadow-md">
                <Sparkles className="h-3 w-3" />
                {MAGAZINE_ISSUE.seasonLine}
              </span>
              <h2 className="font-editorial mt-2.5 text-[1.85rem] leading-[1.08] font-bold text-white drop-shadow-sm">
                {MAGAZINE_ISSUE.coverTitle}
              </h2>
              <p className="mt-2 max-w-[92%] text-xs leading-relaxed text-[#FCE4EC]/95">
                {MAGAZINE_ISSUE.coverSubtitle}
              </p>
              <div className="mt-3.5 flex items-center gap-2">
                <Link
                  href="/publier"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF2F6] px-4 py-2 text-xs font-bold text-[#4A1942] shadow-md transition hover:bg-white"
                >
                  Publier mon article
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <a
                  href="#sommaire"
                  className="inline-flex items-center rounded-full border border-white/40 bg-white/15 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-white/25"
                >
                  Sommaire
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* SOMMAIRE DES 9 RUBRIQUES */}
        <section id="sommaire" className="mag-card rounded-3xl p-4">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="font-editorial text-2xl font-bold text-[#4A1942]">
              Sommaire
            </h2>
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C2185B]">
              9 rubriques
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {CATEGORIES.map((cat) => {
              const selected = activeSlug === cat.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setRubrique(cat.slug)}
                  className={`flex flex-col items-start rounded-2xl border p-2.5 text-left transition ${
                    selected
                      ? "border-[#C2185B] bg-[#C2185B] text-white shadow-md"
                      : "border-[#C2185B]/15 bg-[#FDF2F6]/70 text-[#2C1028] hover:border-[#C2185B]/40"
                  }`}
                >
                  <span className="text-lg leading-none">{cat.emoji}</span>
                  <span className="mt-1.5 text-[11px] font-bold leading-tight">
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* DÉFI DE LA SEMAINE */}
        {state.challenge.isActive && (
          <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#C2185B] via-[#9C144A] to-[#4A1942] p-4 text-white shadow-lg">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F8BBD0]">
                  Défi de la semaine · {state.challenge.hashtag}
                </span>
                <h3 className="font-editorial mt-1 text-xl font-bold leading-snug">
                  {state.challenge.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#FCE4EC]">
                  {state.challenge.description}
                </p>
              </div>
              <Link
                href="/publier?defi=1"
                className="shrink-0 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-[#4A1942] shadow-sm transition hover:bg-[#FDF2F6]"
              >
                Participer
              </Link>
            </div>
          </section>
        )}

        {/* LOOK DE LA SEMAINE (mis en couverture avec accord de l'autrice) */}
        {featuredWeeklyLook && weeklyAuthor && (
          <section className="mag-card overflow-hidden rounded-3xl">
            <div className="flex items-center justify-between bg-[#4A1942] px-4 py-2 text-[#FDF2F6]">
              <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em]">
                <Crown className="h-3.5 w-3.5 text-[#F8BBD0]" />
                Look de la semaine
              </span>
              <span className="text-[10px] text-[#FCE4EC]/90">Avec accord de l&apos;autrice</span>
            </div>
            <Link href={`/post/${featuredWeeklyLook.id}`} className="flex gap-3 p-3.5">
              {featuredWeeklyLook.mediaUrls[0] && (
                <img
                  src={featuredWeeklyLook.mediaUrls[0]}
                  alt={featuredWeeklyLook.title}
                  className="h-24 w-20 shrink-0 rounded-2xl object-cover"
                />
              )}
              <div className="min-w-0">
                <h3 className="font-editorial text-lg font-bold leading-tight text-[#2C1028]">
                  {featuredWeeklyLook.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-[#6E4F68]">
                  {featuredWeeklyLook.content}
                </p>
                <div className="mt-2 text-[11px] font-semibold text-[#C2185B]">
                  Par {weeklyAuthor.displayName} (@{weeklyAuthor.username}) →
                </div>
              </div>
            </Link>
          </section>
        )}

        {/* FILTRES RAPIDES DU FIL */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-2xl font-bold text-[#4A1942]">
              {activeSlug === "toutes"
                ? "Le fil des copines"
                : CATEGORIES.find((c) => c.slug === activeSlug)?.label ?? "Articles"}
            </h2>
            {activeSlug !== "toutes" && (
              <button
                type="button"
                onClick={() => setRubrique("toutes")}
                className="text-xs font-semibold text-[#C2185B] hover:underline"
              >
                Tout voir
              </button>
            )}
          </div>

          <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setRubrique("toutes")}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                activeSlug === "toutes"
                  ? "bg-[#4A1942] text-white"
                  : "bg-white text-[#4A1942] ring-1 ring-[#C2185B]/15"
              }`}
            >
              Toutes
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setRubrique(cat.slug)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  activeSlug === cat.slug
                    ? "bg-[#C2185B] text-white"
                    : "bg-white text-[#4A1942] ring-1 ring-[#C2185B]/15"
                }`}
              >
                {cat.emoji} {cat.label}
              </button>
            ))}
          </div>

          {filteredPosts.length === 0 ? (
            <div className="mag-card rounded-3xl p-8 text-center">
              <p className="font-editorial text-xl font-bold text-[#4A1942]">
                Pas encore de post ici...
              </p>
              <p className="mt-1 text-xs text-[#6E4F68]">
                Sois la première à lancer le papotage dans cette rubrique !
              </p>
              <Link
                href={`/publier?rubrique=${activeSlug}`}
                className="mt-4 inline-flex rounded-full bg-[#C2185B] px-5 py-2 text-xs font-semibold text-white"
              >
                Publier maintenant
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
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
        <div className="flex min-h-screen items-center justify-center bg-[#FDF2F6] text-sm text-[#4A1942]">
          Chargement de Papote...
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
