"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Crown, Flame, Sparkles } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PostCard } from "@/components/PostCard";
import { usePapote } from "@/components/PapoteProvider";

export default function TendancesPage() {
  const { state, visiblePosts, getProfile } = usePapote();

  const trendingPosts = useMemo(() => {
    return [...visiblePosts].sort((a, b) => {
      const score = (postId: string) => {
        const likes = state.likes.filter((l) => l.postId === postId).length;
        const comments = state.comments.filter((c) => c.postId === postId).length;
        const favs = state.favorites.filter((f) => f.postId === postId).length;
        return likes * 2 + comments * 3 + favs * 2;
      };
      return score(b.id) - score(a.id);
    });
  }, [visiblePosts, state.likes, state.comments, state.favorites]);

  const weeklyCandidates = useMemo(
    () =>
      visiblePosts.filter((p) => p.isWeeklyLookCandidate && p.weeklyLookConsent),
    [visiblePosts]
  );

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="rounded-3xl bg-gradient-to-br from-[#4A1942] via-[#7B1F54] to-[#C2185B] p-5 text-white shadow-lg">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F8BBD0]">
            <Flame className="h-4 w-4" />
            Tendances Papote
          </div>
          <h1 className="font-editorial mt-1 text-3xl font-bold leading-tight">
            Ce qui fait papoter les filles
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#FCE4EC]">
            Les articles les plus aimés, commentés et enregistrés en ce moment.
          </p>
        </div>

        {/* Défi de la semaine */}
        <section className="mag-card rounded-3xl p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FCE4EC] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#C2185B]">
              <Sparkles className="h-3 w-3" />
              {state.challenge.hashtag}
            </span>
            <Link
              href="/publier?defi=1"
              className="text-xs font-bold text-[#C2185B] hover:underline"
            >
              Participer →
            </Link>
          </div>
          <h2 className="font-editorial mt-2 text-xl font-bold text-[#4A1942]">
            {state.challenge.title}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#6E4F68]">
            {state.challenge.description}
          </p>
        </section>

        {/* Candidates Look de la semaine avec accord */}
        {weeklyCandidates.length > 0 && (
          <section className="mag-card rounded-3xl p-4">
            <h2 className="font-editorial flex items-center gap-2 text-xl font-bold text-[#4A1942]">
              <Crown className="h-5 w-5 text-[#C2185B]" />
              En lice pour la couverture
            </h2>
            <p className="mt-0.5 text-[11px] text-[#6E4F68]">
              Uniquement des looks dont l&apos;autrice a donné son accord explicite.
            </p>
            <div className="mt-3 space-y-2.5">
              {weeklyCandidates.map((p) => {
                const author = getProfile(p.authorId);
                return (
                  <Link
                    key={p.id}
                    href={`/post/${p.id}`}
                    className="flex items-center gap-3 rounded-2xl bg-[#FDF2F6] p-2.5 transition hover:bg-[#FCE4EC]"
                  >
                    {p.mediaUrls[0] && (
                      <img
                        src={p.mediaUrls[0]}
                        alt={p.title}
                        className="h-14 w-12 shrink-0 rounded-xl object-cover"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-bold text-[#2C1028]">{p.title}</div>
                      <div className="text-[11px] text-[#C2185B]">
                        {author?.displayName} (@{author?.username})
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        <div className="space-y-4">
          {trendingPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      </div>
    </AppShell>
  );
}
