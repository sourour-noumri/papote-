"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Ban,
  Bookmark,
  LogOut,
  Pencil,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  X,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PostCard } from "@/components/PostCard";
import { usePapote } from "@/components/PapoteProvider";

export default function ProfilPage() {
  const params = useParams<{ username: string }>();
  const router = useRouter();
  const {
    state,
    currentUser,
    getProfileByUsername,
    toggleFollow,
    toggleBlock,
    isBlocked,
    updateProfile,
    signOut,
    deleteAccount,
    showToast,
  } = usePapote();

  const profile = getProfileByUsername(params.username);
  const isMe = currentUser?.id === profile?.id;

  const [tab, setTab] = useState<"posts" | "favoris">("posts");
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(profile?.displayName ?? "");
  const [username, setUsername] = useState(profile?.username ?? "");
  const [bio, setBio] = useState(profile?.bio ?? "");
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatarUrl ?? "");

  const userPosts = useMemo(() => {
    if (!profile) return [];
    return state.posts
      .filter((p) => p.authorId === profile.id)
      .filter((p) => !p.isHidden || isMe || currentUser?.isAdmin)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [state.posts, profile, isMe, currentUser]);

  const favoritePosts = useMemo(() => {
    if (!profile || !isMe) return [];
    const favIds = new Set(
      state.favorites.filter((f) => f.userId === profile.id).map((f) => f.postId)
    );
    return state.posts.filter((p) => favIds.has(p.id));
  }, [state.favorites, state.posts, profile, isMe]);

  const followersCount = profile
    ? state.follows.filter((f) => f.followingId === profile.id).length
    : 0;
  const followingCount = profile
    ? state.follows.filter((f) => f.followerId === profile.id).length
    : 0;
  const isFollowing =
    currentUser && profile
      ? state.follows.some(
          (f) => f.followerId === currentUser.id && f.followingId === profile.id
        )
      : false;
  const blocked = profile ? isBlocked(profile.id) : false;

  if (!profile) {
    return (
      <AppShell>
        <div className="mag-card rounded-3xl p-8 text-center">
          <h1 className="font-editorial text-2xl font-bold text-[#4A1942]">
            Profil introuvable
          </h1>
          <Link
            href="/"
            className="mt-4 inline-flex rounded-full bg-[#C2185B] px-5 py-2 text-xs font-semibold text-white"
          >
            Retour à l&apos;accueil
          </Link>
        </div>
      </AppShell>
    );
  }

  const openEdit = () => {
    setDisplayName(profile.displayName);
    setUsername(profile.username);
    setBio(profile.bio);
    setAvatarUrl(profile.avatarUrl);
    setEditing(true);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setAvatarUrl(String(reader.result));
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const res = updateProfile({ displayName, username, bio, avatarUrl });
    if (res.ok) {
      setEditing(false);
      if (username.trim().toLowerCase() !== profile.username.toLowerCase()) {
        router.push(`/profil/${encodeURIComponent(username.trim().replace(/^@+/, ""))}`);
      }
    } else if (res.error) {
      showToast(res.error);
    }
  };

  const handleDeleteAccount = async () => {
    if (
      window.confirm(
        "Es-tu sûre de vouloir supprimer définitivement ton compte et toutes tes publications ?"
      )
    ) {
      await deleteAccount();
      router.push("/");
    }
  };

  return (
    <AppShell>
      <div className="space-y-4">
        {/* Carte profil */}
        <section className="mag-card overflow-hidden rounded-3xl">
          <div className="h-20 bg-gradient-to-r from-[#4A1942] via-[#8E1A4D] to-[#C2185B]" />
          <div className="px-4 pb-5">
            <div className="-mt-10 flex items-end justify-between gap-3">
              <img
                src={profile.avatarUrl}
                alt={profile.displayName}
                className="h-20 w-20 rounded-full object-cover ring-4 ring-[#FFFAFB]"
              />
              <div className="flex flex-wrap gap-2 pb-1">
                {isMe ? (
                  <>
                    <button
                      type="button"
                      onClick={openEdit}
                      className="inline-flex items-center gap-1 rounded-full bg-[#FCE4EC] px-3.5 py-1.5 text-xs font-semibold text-[#C2185B] hover:bg-[#F8BBD0]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Modifier
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await signOut();
                        router.push("/");
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-[#4A1942]/20 px-3 py-1.5 text-xs font-semibold text-[#4A1942]"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => toggleFollow(profile.id)}
                      className={`inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                        isFollowing
                          ? "bg-[#FDF2F6] text-[#4A1942] ring-1 ring-[#C2185B]/25"
                          : "bg-[#C2185B] text-white"
                      }`}
                    >
                      {isFollowing ? (
                        <>
                          <UserCheck className="h-3.5 w-3.5" /> Abonnée
                        </>
                      ) : (
                        <>
                          <UserPlus className="h-3.5 w-3.5" /> Suivre
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleBlock(profile.id)}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold ${
                        blocked
                          ? "bg-red-600 text-white"
                          : "bg-red-50 text-red-700 hover:bg-red-100"
                      }`}
                    >
                      <Ban className="h-3.5 w-3.5" />
                      {blocked ? "Débloquer" : "Bloquer"}
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="mt-3">
              <div className="flex items-center gap-2">
                <h1 className="font-editorial text-2xl font-bold text-[#2C1028]">
                  {profile.displayName}
                </h1>
                {profile.isAdmin && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#4A1942] px-2 py-0.5 text-[10px] font-semibold text-white">
                    <ShieldCheck className="h-3 w-3" /> Rédac
                  </span>
                )}
              </div>
              <p className="text-xs font-semibold text-[#C2185B]">@{profile.username}</p>
              {profile.bio && (
                <p className="mt-2 text-xs leading-relaxed text-[#3F233B]">{profile.bio}</p>
              )}
              <div className="mt-3 flex gap-5 text-xs text-[#6E4F68]">
                <span>
                  <strong className="font-bold text-[#2C1028]">{userPosts.length}</strong> posts
                </span>
                <span>
                  <strong className="font-bold text-[#2C1028]">{followersCount}</strong> abonnées
                </span>
                <span>
                  <strong className="font-bold text-[#2C1028]">{followingCount}</strong> abonnements
                </span>
              </div>
            </div>

            {isMe && (
              <div className="mt-4 border-t border-[#C2185B]/10 pt-3 flex items-center justify-between text-[11px]">
                <span className="text-[#6E4F68]">
                  Ton e-mail est privé et n&apos;est jamais affiché publiquement.
                </span>
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  className="inline-flex items-center gap-1 font-semibold text-red-700 hover:underline"
                >
                  <Trash2 className="h-3 w-3" />
                  Supprimer le compte
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Onglets Publications / Favoris */}
        <div className="grid grid-cols-2 gap-2 rounded-full bg-white p-1 ring-1 ring-[#C2185B]/15">
          <button
            type="button"
            onClick={() => setTab("posts")}
            className={`rounded-full py-2 text-xs font-bold transition ${
              tab === "posts" ? "bg-[#C2185B] text-white" : "text-[#4A1942]"
            }`}
          >
            Publications ({userPosts.length})
          </button>
          <button
            type="button"
            disabled={!isMe}
            onClick={() => setTab("favoris")}
            className={`inline-flex items-center justify-center gap-1 rounded-full py-2 text-xs font-bold transition ${
              tab === "favoris" ? "bg-[#C2185B] text-white" : "text-[#4A1942]"
            } ${!isMe ? "opacity-40" : ""}`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            Favoris {isMe ? `(${favoritePosts.length})` : "(privé)"}
          </button>
        </div>

        <div className="space-y-4">
          {(tab === "posts" ? userPosts : favoritePosts).length === 0 ? (
            <div className="mag-card rounded-3xl p-8 text-center text-xs text-[#6E4F68]">
              {tab === "posts"
                ? "Aucune publication pour le moment."
                : "Enregistre tes posts coups de cœur avec le ruban pour les retrouver ici 💕"}
            </div>
          ) : (
            (tab === "posts" ? userPosts : favoritePosts).map((post) => (
              <PostCard key={post.id} post={post} />
            ))
          )}
        </div>
      </div>

      {/* Modal modification profil */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 sm:items-center">
          <form
            onSubmit={handleSaveProfile}
            className="w-full max-w-sm space-y-3 rounded-3xl bg-[#FFFAFB] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-xl font-bold text-[#4A1942]">
                Modifier mon profil
              </h2>
              <button type="button" onClick={() => setEditing(false)}>
                <X className="h-5 w-5 text-[#6E4F68]" />
              </button>
            </div>
            <div className="flex items-center gap-3">
              <img
                src={avatarUrl}
                alt="Avatar"
                className="h-14 w-14 rounded-full object-cover ring-2 ring-[#C2185B]/30"
              />
              <label className="cursor-pointer rounded-full bg-[#FCE4EC] px-3 py-1.5 text-xs font-semibold text-[#C2185B]">
                Changer la photo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarUpload}
                />
              </label>
            </div>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Nom affiché"
              className="w-full rounded-2xl border border-[#C2185B]/20 bg-white px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Pseudo (libre, mets ce que tu veux !)"
              className="w-full rounded-2xl border border-[#C2185B]/20 bg-white px-3.5 py-2 text-sm"
            />
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              maxLength={280}
              placeholder="Ta petite bio..."
              className="w-full rounded-2xl border border-[#C2185B]/20 bg-white px-3.5 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded-full bg-[#C2185B] py-2.5 text-sm font-bold text-white"
            >
              Enregistrer
            </button>
          </form>
        </div>
      )}
    </AppShell>
  );
}
