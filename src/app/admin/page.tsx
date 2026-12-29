"use client";

import React from "react";
import Link from "next/link";
import { Check, Crown, Eye, EyeOff, ShieldCheck, Trash2, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { usePapote } from "@/components/PapoteProvider";
import { formatRelativeDate } from "@/lib/constants";

export default function AdminPage() {
  const {
    state,
    currentUser,
    getProfile,
    moderateReport,
    toggleHidePost,
    toggleHideComment,
    deletePost,
    setFeaturedWeeklyLook,
    showToast,
  } = usePapote();

  if (!currentUser?.isAdmin) {
    return (
      <AppShell>
        <div className="mag-card rounded-3xl p-8 text-center">
          <ShieldCheck className="mx-auto h-9 w-9 text-[#C2185B]" />
          <h1 className="font-editorial mt-2 text-2xl font-bold text-[#4A1942]">
            Espace réservé à l&apos;administratrice
          </h1>
          <p className="mt-1 text-xs text-[#6E4F68]">
            Connecte-toi avec un compte administratrice (ex. Camille en mode aperçu) pour modérer Papote.
          </p>
          <Link
            href="/connexion"
            className="mt-4 inline-flex rounded-full bg-[#C2185B] px-5 py-2 text-xs font-semibold text-white"
          >
            Changer de compte
          </Link>
        </div>
      </AppShell>
    );
  }

  const openReports = state.reports.filter((r) => r.status === "open");
  const weeklyCandidates = state.posts.filter((p) => p.weeklyLookConsent && !p.isHidden);

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="rounded-3xl bg-[#4A1942] p-5 text-[#FDF2F6] shadow-lg">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F8BBD0]">
            <ShieldCheck className="h-4 w-4" />
            Modération & Sécurité
          </div>
          <h1 className="font-editorial mt-1 text-3xl font-bold">Espace Administratrice</h1>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-2xl bg-white/10 p-2.5">
              <div className="text-xl font-bold">{openReports.length}</div>
              <div className="text-[10px] text-[#FCE4EC]">Signalements ouverts</div>
            </div>
            <div className="rounded-2xl bg-white/10 p-2.5">
              <div className="text-xl font-bold">{state.posts.length}</div>
              <div className="text-[10px] text-[#FCE4EC]">Publications</div>
            </div>
            <div className="rounded-2xl bg-white/10 p-2.5">
              <div className="text-xl font-bold">{state.profiles.length}</div>
              <div className="text-[10px] text-[#FCE4EC]">Membres</div>
            </div>
          </div>
        </div>

        {/* Signalements */}
        <section className="mag-card rounded-3xl p-4 space-y-3">
          <h2 className="font-editorial text-xl font-bold text-[#4A1942]">
            Signalements ({state.reports.length})
          </h2>
          {state.reports.length === 0 ? (
            <p className="text-xs text-[#6E4F68]">Aucun signalement pour le moment 🎉</p>
          ) : (
            <div className="space-y-2.5">
              {state.reports.map((report) => {
                const reporter = getProfile(report.reporterId);
                return (
                  <div
                    key={report.id}
                    className="rounded-2xl border border-[#C2185B]/15 bg-[#FDF2F6]/70 p-3 text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold uppercase tracking-wide text-[#C2185B]">
                        {report.targetType} · {report.status}
                      </span>
                      <span className="text-[10px] text-[#6E4F68]">
                        {formatRelativeDate(report.createdAt)}
                      </span>
                    </div>
                    <p className="text-[#2C1028]">{report.reason}</p>
                    <p className="text-[11px] text-[#6E4F68]">
                      Signalé par @{reporter?.username ?? "anonyme"}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {report.targetType === "post" && (
                        <button
                          type="button"
                          onClick={() => toggleHidePost(report.targetId)}
                          className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-semibold text-amber-900"
                        >
                          <EyeOff className="h-3 w-3" /> Masquer/Afficher
                        </button>
                      )}
                      {report.targetType === "comment" && (
                        <button
                          type="button"
                          onClick={() => toggleHideComment(report.targetId)}
                          className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-semibold text-amber-900"
                        >
                          <EyeOff className="h-3 w-3" /> Masquer/Afficher
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => moderateReport(report.id, "actioned")}
                        className="inline-flex items-center gap-1 rounded-full bg-[#C2185B] px-3 py-1 text-[11px] font-semibold text-white"
                      >
                        <Check className="h-3 w-3" /> Traité
                      </button>
                      <button
                        type="button"
                        onClick={() => moderateReport(report.id, "dismissed")}
                        className="inline-flex items-center gap-1 rounded-full border border-[#4A1942]/20 px-3 py-1 text-[11px] font-semibold text-[#4A1942]"
                      >
                        <X className="h-3 w-3" /> Classer sans suite
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Sélection du Look de la semaine (avec accord) */}
        <section className="mag-card rounded-3xl p-4 space-y-3">
          <h2 className="font-editorial flex items-center gap-2 text-xl font-bold text-[#4A1942]">
            <Crown className="h-5 w-5 text-[#C2185B]" />
            Look de la semaine (avec accord)
          </h2>
          {weeklyCandidates.length === 0 ? (
            <p className="text-xs text-[#6E4F68]">
              Aucun post n&apos;a encore coché l&apos;accord pour apparaître en couverture.
            </p>
          ) : (
            <div className="space-y-2">
              {weeklyCandidates.map((p) => {
                const author = getProfile(p.authorId);
                return (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-2 rounded-2xl bg-[#FDF2F6] p-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-bold text-[#2C1028]">{p.title}</div>
                      <div className="text-[11px] text-[#6E4F68]">
                        Par @{author?.username} · Accord confirmé ✅
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const res = setFeaturedWeeklyLook(p.id);
                        if (!res.ok && res.error) showToast(res.error);
                      }}
                      className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold ${
                        p.isFeaturedCover
                          ? "bg-[#4A1942] text-white"
                          : "bg-[#C2185B] text-white hover:bg-[#9C144A]"
                      }`}
                    >
                      {p.isFeaturedCover ? "En couverture" : "Mettre en une"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Gestion rapide des posts */}
        <section className="mag-card rounded-3xl p-4 space-y-2.5">
          <h2 className="font-editorial text-xl font-bold text-[#4A1942]">
            Gérer les publications
          </h2>
          {state.posts.slice(0, 8).map((p) => {
            const author = getProfile(p.authorId);
            return (
              <div
                key={p.id}
                className="flex items-center justify-between gap-2 rounded-2xl border border-[#C2185B]/10 bg-white p-2.5 text-xs"
              >
                <div className="min-w-0">
                  <div className="truncate font-semibold text-[#2C1028]">{p.title}</div>
                  <div className="text-[10px] text-[#6E4F68]">
                    @{author?.username} {p.isHidden ? "· Masqué" : ""}
                  </div>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    onClick={() => toggleHidePost(p.id)}
                    className="rounded-full bg-[#FDF2F6] p-1.5 text-[#4A1942]"
                    title={p.isHidden ? "Rendre visible" : "Masquer"}
                  >
                    {p.isHidden ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm("Supprimer définitivement ce post ?")) deletePost(p.id);
                    }}
                    className="rounded-full bg-red-50 p-1.5 text-red-700"
                    title="Supprimer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      </div>
    </AppShell>
  );
}
