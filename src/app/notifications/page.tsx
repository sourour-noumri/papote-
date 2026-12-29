"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  AtSign,
  Bell,
  CheckCheck,
  Crown,
  Heart,
  MessageCircle,
  UserPlus,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { usePapote } from "@/components/PapoteProvider";
import { formatRelativeDate } from "@/lib/constants";
import type { NotificationType } from "@/lib/types";

const NOTIF_META: Record<
  NotificationType,
  { label: string; icon: React.ComponentType<{ className?: string }>; color: string }
> = {
  like: { label: "a aimé ta publication", icon: Heart, color: "text-[#C2185B] bg-[#FCE4EC]" },
  comment: {
    label: "a commenté ta publication",
    icon: MessageCircle,
    color: "text-[#4A1942] bg-[#F3E5F5]",
  },
  reply: {
    label: "a répondu à ton commentaire",
    icon: MessageCircle,
    color: "text-[#4A1942] bg-[#FCE4EC]",
  },
  mention: {
    label: "t'a mentionnée avec @pseudo",
    icon: AtSign,
    color: "text-[#C2185B] bg-[#FCE4EC]",
  },
  follow: {
    label: "s'est abonnée à ton compte",
    icon: UserPlus,
    color: "text-white bg-[#C2185B]",
  },
  weekly_look: {
    label: "a choisi ton look pour la couverture de la semaine !",
    icon: Crown,
    color: "text-[#4A1942] bg-[#F8BBD0]",
  },
};

export default function NotificationsPage() {
  const {
    state,
    currentUser,
    getProfile,
    markNotificationRead,
    markAllNotificationsRead,
  } = usePapote();

  const myNotifs = useMemo(() => {
    if (!currentUser) return [];
    return state.notifications
      .filter((n) => n.recipientId === currentUser.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [state.notifications, currentUser]);

  if (!currentUser) {
    return (
      <AppShell>
        <div className="mag-card rounded-3xl p-8 text-center">
          <Bell className="mx-auto h-8 w-8 text-[#C2185B]" />
          <h1 className="font-editorial mt-2 text-2xl font-bold text-[#4A1942]">
            Tes notifications
          </h1>
          <p className="mt-1 text-xs text-[#6E4F68]">
            Connecte-toi pour voir les J&apos;aime, commentaires, réponses, mentions et nouvelles abonnées.
          </p>
          <Link
            href="/connexion"
            className="mt-4 inline-flex rounded-full bg-[#C2185B] px-5 py-2 text-xs font-semibold text-white"
          >
            Me connecter
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <div>
            <h1 className="font-editorial text-3xl font-bold text-[#4A1942]">Notifications</h1>
            <p className="text-xs text-[#6E4F68]">
              Mises à jour en temps réel de tes interactions.
            </p>
          </div>
          {myNotifs.some((n) => !n.isRead) && (
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-[#C2185B] ring-1 ring-[#C2185B]/20 hover:bg-[#FCE4EC]"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Tout lire
            </button>
          )}
        </div>

        {myNotifs.length === 0 ? (
          <div className="mag-card rounded-3xl p-8 text-center">
            <p className="text-sm font-semibold text-[#4A1942]">Tout est calme pour l&apos;instant</p>
            <p className="mt-1 text-xs text-[#6E4F68]">
              Publie un look ou commente un article pour lancer la discussion !
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {myNotifs.map((n) => {
              const actor = getProfile(n.actorId);
              const meta = NOTIF_META[n.type];
              const Icon = meta.icon;
              if (!actor) return null;
              const href = n.postId ? `/post/${n.postId}` : `/profil/${actor.username}`;
              return (
                <Link
                  key={n.id}
                  href={href}
                  onClick={() => markNotificationRead(n.id)}
                  className={`flex items-center gap-3 rounded-2xl border p-3 transition ${
                    n.isRead
                      ? "border-[#C2185B]/10 bg-[#FFFAFB]"
                      : "border-[#C2185B]/35 bg-[#FCE4EC]/55 shadow-xs"
                  }`}
                >
                  <div className="relative shrink-0">
                    <img
                      src={actor.avatarUrl}
                      alt={actor.displayName}
                      className="h-11 w-11 rounded-full object-cover"
                    />
                    <span
                      className={`absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full ring-2 ring-white ${meta.color}`}
                    >
                      <Icon className="h-2.5 w-2.5" />
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs leading-snug text-[#2C1028]">
                      <strong className="font-semibold">{actor.displayName}</strong> {meta.label}
                    </p>
                    <p className="mt-0.5 text-[10px] text-[#6E4F68]">
                      {formatRelativeDate(n.createdAt)}
                    </p>
                  </div>
                  {!n.isRead && (
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#C2185B]" />
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
