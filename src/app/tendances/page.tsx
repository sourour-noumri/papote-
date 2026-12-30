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
    () => visiblePosts.filter((p) => p.isWeeklyLookCandidate && p.weeklyLookConsent),
    [visiblePosts]
  );

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="mag-card rounded-[24px] p-5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#B81457]">
            <Flame className="h-4 w-4" />
            <span>Tendances</span>
          </div>
          <h1 className="font-editorial mt-1.5 text-[30px] leading-tight font-bold text-[#1D0C19]">
            Ce qui fait papoter
          </h1>
          <p className="mt-1.5 text-[14px] leading-relaxed text-[#665061]">
            Les articles les plus aimés, commentés et enregistrés cette semaine.
          </p>
        </div>

        {/* Défi de la semaine */}
        <section className="rounded-[24px] bg-[#34112E] p-5 text-white">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#F2B6CE]">
              <Sparkles className="h-3.5 w-3.5" />
              {state.challenge.hashtag}
            </span>
            <Link
              href="/publier?defi=1"
              className="rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-[#34112E] hover:bg-[#FCF7F9]"
            >
              Participer
            </Link>
          </div>
          <h2 className="font-editorial mt-2 text-[22px] font-bold leading-snug">
            {state.challenge.title}
          </h2>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/80">
            {state.challenge.description}
          </p>
        </section>

        {/* Candidates Look de la semaine */}
        {weeklyCandidates.length > 0 && (
          <section className="mag-card rounded-[24px] p-4">
            <h2 className="font-editorial flex items-center gap-2 text-xl font-bold text-[#1D0C19]">
              <Crown className="h-5 w-5 text-[#B81457]" />
              En lice pour la couverture
            </h2>
            <p className="mt-0.5 text-xs text-[#665061]">
              Uniquement des looks avec l&apos;accord explicite de leur autrice.
            </p>
            <div className="mt-3 divide-y divide-[#EDE0E6]">
              {weeklyCandidates.map((p) => {
                const author = getProfile(p.authorId);
                return (
                  <Link
                    key={p.id}
                    href={`/post/${p.id}`}
                    className="flex items-center gap-3 py-2.5 transition hover:opacity-85"
                  >
                    {p.mediaUrls[0] && (
                      <img
                        src={p.mediaUrls[0]}
                        alt={p.title}
                        className="h-14 w-12 shrink-0 rounded-xl object-cover"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[14px] font-bold text-[#1D0C19]">{p.title}</div>
                      <div className="text-xs text-[#665061]">{author?.displayName}</div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        <div className="space-y-5">
          {trendingPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      </div>
    </AppShell>
  );
}
