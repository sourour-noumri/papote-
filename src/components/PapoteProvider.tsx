"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { INITIAL_SEED_STATE } from "@/lib/seed";
import { calculateAge, extractMentions, MINIMUM_AGE } from "@/lib/constants";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  mapBlock,
  mapChallenge,
  mapComment,
  mapFavorite,
  mapFollow,
  mapLike,
  mapNotification,
  mapPost,
  mapProfile,
  mapReport,
} from "@/lib/supabase/mappers";
import type {
  AppNotification,
  MediaType,
  PapoteStoreState,
  Post,
  Profile,
  ReportStatus,
  ReportTargetType,
} from "@/lib/types";

const STORAGE_KEY = "papote_state_v1";
const CHANNEL_NAME = "papote_realtime_channel";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

async function dataUrlToBlob(dataUrl: string): Promise<Blob | null> {
  try {
    const res = await fetch(dataUrl);
    return await res.blob();
  } catch {
    return null;
  }
}

interface ActionResult {
  ok: boolean;
  error?: string;
}

interface SignUpPayload {
  email: string;
  password: string;
  username: string;
  displayName: string;
  birthDate: string;
  acceptedRules: boolean;
}

interface CreatePostPayload {
  categorySlug: string;
  title: string;
  content: string;
  mediaUrls: string[];
  mediaType: MediaType;
  isSponsored: boolean;
  sponsorLabel?: string;
  isWeeklyLookCandidate?: boolean;
  weeklyLookConsent?: boolean;
}

interface PapoteContextValue {
  state: PapoteStoreState;
  mode: "supabase" | "demo";
  ready: boolean;
  currentUser: Profile | null;
  toast: string | null;
  showToast: (msg: string) => void;
  getProfile: (id: string) => Profile | undefined;
  getProfileByUsername: (username: string) => Profile | undefined;
  unreadNotificationsCount: number;
  isBlocked: (userId: string) => boolean;
  visiblePosts: Post[];
  featuredWeeklyLook: Post | null;

  // Auth & Profils
  signUpEmail: (payload: SignUpPayload) => Promise<ActionResult>;
  signInEmail: (email: string, password: string) => Promise<ActionResult>;
  signInGoogle: () => Promise<ActionResult>;
  signOut: () => Promise<void>;
  switchDemoAccount: (userId: string) => void;
  updateProfile: (patch: Partial<Pick<Profile, "displayName" | "username" | "bio" | "avatarUrl">>) => ActionResult;
  deleteAccount: () => Promise<ActionResult>;

  // Publications
  createPost: (payload: CreatePostPayload) => ActionResult & { postId?: string };
  updatePost: (postId: string, patch: Partial<CreatePostPayload>) => ActionResult;
  deletePost: (postId: string) => ActionResult;

  // Interactions sociales
  toggleLike: (postId: string) => void;
  addComment: (postId: string, content: string, parentId?: string | null) => ActionResult;
  deleteComment: (commentId: string) => ActionResult;
  toggleFollow: (targetUserId: string) => void;
  toggleFavorite: (postId: string) => void;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Sécurité & Modération
  toggleBlock: (targetUserId: string) => void;
  createReport: (targetType: ReportTargetType, targetId: string, reason: string) => ActionResult;
  moderateReport: (reportId: string, status: ReportStatus, adminNote?: string) => void;
  toggleHidePost: (postId: string) => void;
  toggleHideComment: (commentId: string) => void;
  setFeaturedWeeklyLook: (postId: string) => ActionResult;
}

const PapoteContext = createContext<PapoteContextValue | null>(null);

export function PapoteProvider({ children }: { children: React.ReactNode }) {
  const mode: "supabase" | "demo" = isSupabaseConfigured() ? "supabase" : "demo";
  const [state, setState] = useState<PapoteStoreState>(
    mode === "supabase"
      ? {
          profiles: [],
          posts: [],
          likes: [],
          comments: [],
          follows: [],
          favorites: [],
          notifications: [],
          blocks: [],
          reports: [],
          challenge: INITIAL_SEED_STATE.challenge,
          currentUserId: null,
          demoEmails: {},
        }
      : INITIAL_SEED_STATE
  );
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3600);
  }, []);

  // Chargement complet depuis Supabase (quand connectée)
  const loadFromSupabase = useCallback(async (userId: string | null) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    if (!userId) {
      setState((prev) => ({ ...prev, currentUserId: null }));
      return;
    }

    const { data: sessionData } = await supabase.auth.getSession();
    const authUser = sessionData.session?.user;

    let [
      profilesRes,
      postsRes,
      likesRes,
      commentsRes,
      followsRes,
      favoritesRes,
      notificationsRes,
      blocksRes,
      reportsRes,
      challengeRes,
    ] = await Promise.all([
      supabase.from("profiles").select("*").order("created_at", { ascending: false }),
      supabase.from("posts").select("*").order("created_at", { ascending: false }),
      supabase.from("likes").select("*"),
      supabase.from("comments").select("*").order("created_at", { ascending: true }),
      supabase.from("follows").select("*"),
      supabase.from("favorites").select("*"),
      supabase.from("notifications").select("*").order("created_at", { ascending: false }),
      supabase.from("blocks").select("*"),
      supabase.from("reports").select("*").order("created_at", { ascending: false }),
      supabase.from("challenges").select("*").eq("is_active", true).limit(1),
    ]);

    // Si le compte vient d'être confirmé par e-mail (ou Google OAuth) et n'a pas encore de profil, on le crée automatiquement !
    const hasMyProfile = (profilesRes.data ?? []).some((p) => String((p as Record<string, unknown>).id) === userId);
    if (!hasMyProfile && authUser) {
      const meta = (authUser.user_metadata ?? {}) as Record<string, unknown>;
      const fallbackName = String(
        meta.username || meta.display_name || meta.full_name || authUser.email?.split("@")[0] || "Copine"
      );
      const { error: upsertErr } = await supabase.from("profiles").upsert({
        id: userId,
        username: fallbackName,
        display_name: String(meta.display_name || meta.full_name || fallbackName),
        birth_date: String(meta.birth_date || "2000-01-01"),
        avatar_url: String(meta.avatar_url || "/images/makeup.jpg"),
      });
      if (!upsertErr) {
        profilesRes = await supabase
          .from("profiles")
          .select("*")
          .order("created_at", { ascending: false });
      }
    }

    setState((prev) => ({
      ...prev,
      currentUserId: userId,
      profiles: (profilesRes.data ?? []).map((r) => mapProfile(r as Record<string, unknown>)),
      posts: (postsRes.data ?? []).map((r) => mapPost(r as Record<string, unknown>)),
      likes: (likesRes.data ?? []).map((r) => mapLike(r as Record<string, unknown>)),
      comments: (commentsRes.data ?? []).map((r) => mapComment(r as Record<string, unknown>)),
      follows: (followsRes.data ?? []).map((r) => mapFollow(r as Record<string, unknown>)),
      favorites: (favoritesRes.data ?? []).map((r) => mapFavorite(r as Record<string, unknown>)),
      notifications: (notificationsRes.data ?? []).map((r) =>
        mapNotification(r as Record<string, unknown>)
      ),
      blocks: (blocksRes.data ?? []).map((r) => mapBlock(r as Record<string, unknown>)),
      reports: (reportsRes.data ?? []).map((r) => mapReport(r as Record<string, unknown>)),
      challenge: challengeRes.data?.[0]
        ? mapChallenge(challengeRes.data[0] as Record<string, unknown>)
        : prev.challenge,
    }));
  }, []);

  // Initialisation : Supabase Auth + Realtime OU Mode démo local
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      let active = true;
      supabase.auth.getSession().then(async ({ data }) => {
        if (!active) return;
        const uidVal = data.session?.user?.id ?? null;
        await loadFromSupabase(uidVal);
        if (active) setReady(true);
      });

      const { data: authSub } = supabase.auth.onAuthStateChange((_event, session) => {
        const uidVal = session?.user?.id ?? null;
        loadFromSupabase(uidVal);
      });

      const rtChannel = supabase
        .channel("papote-live")
        .on("postgres_changes", { event: "*", schema: "public", table: "posts" }, () => {
          supabase.auth.getSession().then(({ data }) => loadFromSupabase(data.session?.user?.id ?? null));
        })
        .on("postgres_changes", { event: "*", schema: "public", table: "likes" }, () => {
          supabase.auth.getSession().then(({ data }) => loadFromSupabase(data.session?.user?.id ?? null));
        })
        .on("postgres_changes", { event: "*", schema: "public", table: "comments" }, () => {
          supabase.auth.getSession().then(({ data }) => loadFromSupabase(data.session?.user?.id ?? null));
        })
        .on("postgres_changes", { event: "*", schema: "public", table: "notifications" }, () => {
          supabase.auth.getSession().then(({ data }) => loadFromSupabase(data.session?.user?.id ?? null));
        })
        .on("postgres_changes", { event: "*", schema: "public", table: "follows" }, () => {
          supabase.auth.getSession().then(({ data }) => loadFromSupabase(data.session?.user?.id ?? null));
        })
        .subscribe();

      return () => {
        active = false;
        authSub.subscription.unsubscribe();
        supabase.removeChannel(rtChannel);
      };
    }

    // Mode démo local
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PapoteStoreState;
        if (parsed && Array.isArray(parsed.profiles) && Array.isArray(parsed.posts)) {
          setState(parsed);
        }
      }
    } catch {
      // ignore corrupted storage
    } finally {
      setReady(true);
    }

    if (typeof window !== "undefined" && "BroadcastChannel" in window) {
      const bc = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current = bc;
      bc.onmessage = (event) => {
        if (event.data?.type === "STATE_UPDATE" && event.data?.payload) {
          setState(event.data.payload);
        }
      };
      return () => bc.close();
    }
  }, [loadFromSupabase]);

  const commit = useCallback(
    (updater: (prev: PapoteStoreState) => PapoteStoreState) => {
      setState((prev) => {
        const next = updater(prev);
        if (mode === "demo") {
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
          } catch {
            // quota exceeded
          }
          channelRef.current?.postMessage({ type: "STATE_UPDATE", payload: next });
        }
        return next;
      });
    },
    [mode]
  );

  const getProfile = useCallback(
    (id: string) => state.profiles.find((p) => p.id === id),
    [state.profiles]
  );

  const getProfileByUsername = useCallback(
    (username: string) => {
      const decoded = decodeURIComponent(username).toLowerCase();
      return state.profiles.find((p) => p.username.toLowerCase() === decoded);
    },
    [state.profiles]
  );

  const currentUser = useMemo(
    () =>
      state.currentUserId
        ? state.profiles.find((p) => p.id === state.currentUserId) ?? null
        : null,
    [state.currentUserId, state.profiles]
  );

  const isBlocked = useCallback(
    (userId: string) => {
      if (!currentUser) return false;
      return state.blocks.some((b) => b.blockerId === currentUser.id && b.blockedId === userId);
    },
    [currentUser, state.blocks]
  );

  const visiblePosts = useMemo(() => {
    return state.posts
      .filter((post) => {
        if (post.isHidden && !currentUser?.isAdmin && post.authorId !== currentUser?.id) {
          return false;
        }
        if (isBlocked(post.authorId)) return false;
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [state.posts, currentUser, isBlocked]);

  const featuredWeeklyLook = useMemo(() => {
    return (
      visiblePosts.find((p) => p.isFeaturedCover && p.weeklyLookConsent && !p.isHidden) ?? null
    );
  }, [visiblePosts]);

  const unreadNotificationsCount = useMemo(() => {
    if (!currentUser) return 0;
    return state.notifications.filter((n) => n.recipientId === currentUser.id && !n.isRead).length;
  }, [state.notifications, currentUser]);

  // --- AUTH ---
  const signUpEmail = useCallback(
    async (payload: SignUpPayload): Promise<ActionResult> => {
      const cleanEmail = payload.email.trim().toLowerCase();
      if (!isValidEmail(cleanEmail)) {
        return {
          ok: false,
          error: "Merci d'entrer une adresse e-mail valide (ex. prenom@exemple.com).",
        };
      }
      const cleanUsername = payload.username.trim().replace(/^@+/, "");
      if (!cleanUsername) {
        return { ok: false, error: "Choisis un pseudo (tu peux mettre ce que tu veux !)." };
      }
      if (!payload.birthDate || calculateAge(payload.birthDate) < MINIMUM_AGE) {
        return {
          ok: false,
          error: `Il faut avoir au moins ${MINIMUM_AGE} ans pour rejoindre Papote.`,
        };
      }
      if (!payload.acceptedRules) {
        return {
          ok: false,
          error: "Merci d'accepter les règles de bienveillance de la communauté.",
        };
      }

      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password: payload.password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
            data: {
              username: cleanUsername,
              display_name: payload.displayName.trim() || cleanUsername,
              birth_date: payload.birthDate,
            },
          },
        });
        if (error) return { ok: false, error: error.message };
        if (!data.session && data.user) {
          return {
            ok: false,
            error:
              "Compte créé ! Ouvre ta boîte e-mail et clique sur le lien de confirmation avant de te connecter.",
          };
        }
        if (data.user) {
          const { error: profErr } = await supabase.from("profiles").upsert({
            id: data.user.id,
            username: cleanUsername,
            display_name: payload.displayName.trim() || cleanUsername,
            birth_date: payload.birthDate,
            avatar_url: "/images/makeup.jpg",
          });
          if (profErr) return { ok: false, error: profErr.message };
          await loadFromSupabase(data.user.id);
        }
        showToast(`Bienvenue sur Papote, ${cleanUsername} !`);
        return { ok: true };
      }

      const newId = uid("user");
      const newProfile: Profile = {
        id: newId,
        username: cleanUsername,
        displayName: payload.displayName.trim() || cleanUsername,
        bio: "Nouvelle copine sur Papote 💕",
        avatarUrl: "/images/makeup.jpg",
        birthDate: payload.birthDate,
        isAdmin: false,
        createdAt: new Date().toISOString(),
      };
      commit((prev) => ({
        ...prev,
        profiles: [newProfile, ...prev.profiles],
        currentUserId: newId,
        demoEmails: { ...prev.demoEmails, [newId]: cleanEmail },
      }));
      showToast(`Bienvenue sur Papote, ${cleanUsername} !`);
      return { ok: true };
    },
    [commit, loadFromSupabase, showToast]
  );

  const signInEmail = useCallback(
    async (email: string, password: string): Promise<ActionResult> => {
      const targetEmail = email.trim().toLowerCase();
      if (!isValidEmail(targetEmail)) {
        return { ok: false, error: "Merci d'entrer une adresse e-mail valide." };
      }
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: targetEmail,
          password,
        });
        if (error) return { ok: false, error: error.message };
        if (data.user) await loadFromSupabase(data.user.id);
        showToast("Contente de te revoir sur Papote 💕");
        return { ok: true };
      }

      const matchedId = Object.entries(state.demoEmails).find(
        ([, val]) => val.toLowerCase() === targetEmail
      )?.[0];
      if (!matchedId) {
        return {
          ok: false,
          error:
            "Aucun compte associé à cet e-mail. Crée ton compte dans l'onglet « Inscription » !",
        };
      }
      commit((prev) => ({ ...prev, currentUserId: matchedId }));
      showToast("Contente de te revoir sur Papote 💕");
      return { ok: true };
    },
    [state.demoEmails, commit, loadFromSupabase, showToast]
  );

  const signInGoogle = useCallback(async (): Promise<ActionResult> => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      });
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    }
    commit((prev) => ({ ...prev, currentUserId: prev.profiles[0]?.id ?? null }));
    showToast("Connexion Google simulée.");
    return { ok: true };
  }, [commit, showToast]);

  const signOut = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    commit((prev) => ({ ...prev, currentUserId: null }));
    showToast("À très vite pour papoter !");
  }, [commit, showToast]);

  const switchDemoAccount = useCallback(
    (userId: string) => {
      if (mode === "supabase") return;
      commit((prev) => ({ ...prev, currentUserId: userId }));
      const p = state.profiles.find((u) => u.id === userId);
      if (p) showToast(`Connectée en tant que ${p.username}`);
    },
    [mode, commit, state.profiles, showToast]
  );

  const updateProfile = useCallback(
    (
      patch: Partial<Pick<Profile, "displayName" | "username" | "bio" | "avatarUrl">>
    ): ActionResult => {
      if (!currentUser) return { ok: false, error: "Connecte-toi d'abord." };
      if (patch.username !== undefined) {
        const clean = patch.username.trim().replace(/^@+/, "");
        if (!clean) return { ok: false, error: "Ton pseudo ne peut pas être vide." };
        patch = { ...patch, username: clean };
      }

      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        void (async () => {
          let finalAvatar = patch.avatarUrl;
          if (finalAvatar && finalAvatar.startsWith("data:")) {
            const blob = await dataUrlToBlob(finalAvatar);
            if (blob) {
              const path = `${currentUser.id}/avatar-${Date.now()}.jpg`;
              const up = await supabase.storage
                .from("papote-avatars")
                .upload(path, blob, { upsert: true });
              if (!up.error) {
                const { data: pub } = supabase.storage.from("papote-avatars").getPublicUrl(path);
                finalAvatar = pub.publicUrl;
              }
            }
          }
          await supabase
            .from("profiles")
            .update({
              ...(patch.displayName !== undefined ? { display_name: patch.displayName } : {}),
              ...(patch.username !== undefined ? { username: patch.username } : {}),
              ...(patch.bio !== undefined ? { bio: patch.bio } : {}),
              ...(finalAvatar !== undefined ? { avatar_url: finalAvatar } : {}),
            })
            .eq("id", currentUser.id);
          await loadFromSupabase(currentUser.id);
        })();
      }

      commit((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) => (p.id === currentUser.id ? { ...p, ...patch } : p)),
      }));
      showToast("Profil mis à jour ✨");
      return { ok: true };
    },
    [currentUser, commit, loadFromSupabase, showToast]
  );

  const deleteAccount = useCallback(async (): Promise<ActionResult> => {
    if (!currentUser) return { ok: false, error: "Aucun compte connecté." };
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.rpc("delete_my_account");
      await supabase.auth.signOut();
    }
    const targetId = currentUser.id;
    commit((prev) => {
      const { [targetId]: _removed, ...restEmails } = prev.demoEmails;
      return {
        ...prev,
        currentUserId: null,
        demoEmails: restEmails,
        profiles: prev.profiles.filter((p) => p.id !== targetId),
        posts: prev.posts.filter((p) => p.authorId !== targetId),
        comments: prev.comments.filter((c) => c.authorId !== targetId),
        likes: prev.likes.filter((l) => l.userId !== targetId),
        follows: prev.follows.filter((f) => f.followerId !== targetId && f.followingId !== targetId),
        favorites: prev.favorites.filter((f) => f.userId !== targetId),
        notifications: prev.notifications.filter(
          (n) => n.recipientId !== targetId && n.actorId !== targetId
        ),
        blocks: prev.blocks.filter((b) => b.blockerId !== targetId && b.blockedId !== targetId),
      };
    });
    showToast("Ton compte et tes données ont été supprimés.");
    return { ok: true };
  }, [currentUser, commit, showToast]);

  const buildMentionNotifications = (
    prev: PapoteStoreState,
    text: string,
    actorId: string,
    postId: string,
    commentId?: string
  ): AppNotification[] => {
    const usernames = extractMentions(text);
    const created: AppNotification[] = [];
    for (const uname of usernames) {
      const target = prev.profiles.find((p) => p.username.toLowerCase() === uname);
      if (target && target.id !== actorId) {
        created.push({
          id: uid("notif"),
          recipientId: target.id,
          actorId,
          type: "mention",
          postId,
          commentId,
          isRead: false,
          createdAt: new Date().toISOString(),
        });
      }
    }
    return created;
  };

  // --- POSTS ---
  const createPost = useCallback(
    (payload: CreatePostPayload): ActionResult & { postId?: string } => {
      if (!currentUser) return { ok: false, error: "Connecte-toi pour publier ✨" };
      if (payload.title.trim().length < 2) {
        return { ok: false, error: "Ajoute un petit titre accrocheur !" };
      }
      if (payload.content.trim().length < 1) {
        return { ok: false, error: "Écris quelques mots avant de publier." };
      }

      const postId = mode === "supabase" ? crypto.randomUUID() : uid("post");
      const nowIso = new Date().toISOString();
      const newPost: Post = {
        id: postId,
        authorId: currentUser.id,
        categorySlug: payload.categorySlug,
        title: payload.title.trim(),
        content: payload.content.trim(),
        mediaUrls: payload.mediaUrls,
        mediaType: payload.mediaType,
        isSponsored: payload.isSponsored,
        sponsorLabel: payload.isSponsored
          ? payload.sponsorLabel?.trim() || "Publicité / Partenariat"
          : undefined,
        isWeeklyLookCandidate: Boolean(payload.isWeeklyLookCandidate),
        weeklyLookConsent: Boolean(payload.isWeeklyLookCandidate && payload.weeklyLookConsent),
        isFeaturedCover: false,
        isHidden: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        void (async () => {
          const uploadedUrls: string[] = [];
          for (let i = 0; i < payload.mediaUrls.length; i++) {
            const url = payload.mediaUrls[i];
            if (url.startsWith("data:") || url.startsWith("blob:")) {
              const blob = await dataUrlToBlob(url);
              if (blob) {
                const ext = payload.mediaType === "video" ? "mp4" : "jpg";
                const path = `${currentUser.id}/${postId}-${i}.${ext}`;
                const up = await supabase.storage
                  .from("papote-media")
                  .upload(path, blob, { upsert: true });
                if (!up.error) {
                  const { data: pub } = supabase.storage.from("papote-media").getPublicUrl(path);
                  uploadedUrls.push(pub.publicUrl);
                  continue;
                }
              }
            }
            if (!url.startsWith("blob:")) uploadedUrls.push(url);
          }

          await supabase.from("posts").insert({
            id: postId,
            author_id: currentUser.id,
            category_slug: newPost.categorySlug,
            title: newPost.title,
            content: newPost.content,
            media_urls: uploadedUrls,
            media_type: newPost.mediaType,
            is_sponsored: newPost.isSponsored,
            sponsor_label: newPost.sponsorLabel ?? null,
            is_weekly_look_candidate: newPost.isWeeklyLookCandidate,
            weekly_look_consent: newPost.weeklyLookConsent,
          });
          await loadFromSupabase(currentUser.id);
        })();
      }

      commit((prev) => ({
        ...prev,
        posts: [newPost, ...prev.posts],
        notifications: [
          ...buildMentionNotifications(prev, newPost.content, currentUser.id, postId),
          ...prev.notifications,
        ],
      }));
      showToast("Ta publication est en ligne 💕");
      return { ok: true, postId };
    },
    [mode, currentUser, commit, loadFromSupabase, showToast]
  );

  const updatePost = useCallback(
    (postId: string, patch: Partial<CreatePostPayload>): ActionResult => {
      if (!currentUser) return { ok: false, error: "Connecte-toi d'abord." };
      const post = state.posts.find((p) => p.id === postId);
      if (!post) return { ok: false, error: "Publication introuvable." };
      if (post.authorId !== currentUser.id && !currentUser.isAdmin) {
        return { ok: false, error: "Tu ne peux modifier que tes propres publications." };
      }

      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        void supabase
          .from("posts")
          .update({
            ...(patch.categorySlug !== undefined ? { category_slug: patch.categorySlug } : {}),
            ...(patch.title !== undefined ? { title: patch.title } : {}),
            ...(patch.content !== undefined ? { content: patch.content } : {}),
            ...(patch.isSponsored !== undefined ? { is_sponsored: patch.isSponsored } : {}),
            ...(patch.sponsorLabel !== undefined ? { sponsor_label: patch.sponsorLabel } : {}),
            ...(patch.isWeeklyLookCandidate !== undefined
              ? { is_weekly_look_candidate: patch.isWeeklyLookCandidate }
              : {}),
            ...(patch.weeklyLookConsent !== undefined
              ? { weekly_look_consent: patch.weeklyLookConsent }
              : {}),
          })
          .eq("id", postId);
      }

      commit((prev) => ({
        ...prev,
        posts: prev.posts.map((p) =>
          p.id === postId
            ? {
                ...p,
                ...patch,
                sponsorLabel:
                  patch.isSponsored !== undefined
                    ? patch.isSponsored
                      ? patch.sponsorLabel?.trim() || "Publicité / Partenariat"
                      : undefined
                    : p.sponsorLabel,
                updatedAt: new Date().toISOString(),
              }
            : p
        ),
      }));
      showToast("Publication modifiée ✨");
      return { ok: true };
    },
    [currentUser, state.posts, commit, showToast]
  );

  const deletePost = useCallback(
    (postId: string): ActionResult => {
      if (!currentUser) return { ok: false, error: "Connecte-toi d'abord." };
      const post = state.posts.find((p) => p.id === postId);
      if (!post) return { ok: false, error: "Publication introuvable." };
      if (post.authorId !== currentUser.id && !currentUser.isAdmin) {
        return { ok: false, error: "Tu ne peux supprimer que tes propres publications." };
      }
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        void supabase.from("posts").delete().eq("id", postId);
      }
      commit((prev) => ({
        ...prev,
        posts: prev.posts.filter((p) => p.id !== postId),
        comments: prev.comments.filter((c) => c.postId !== postId),
        likes: prev.likes.filter((l) => l.postId !== postId),
        favorites: prev.favorites.filter((f) => f.postId !== postId),
      }));
      showToast("Publication supprimée.");
      return { ok: true };
    },
    [currentUser, state.posts, commit, showToast]
  );

  // --- INTERACTIONS ---
  const toggleLike = useCallback(
    (postId: string) => {
      if (!currentUser) {
        showToast("Connecte-toi pour aimer cette publication 💕");
        return;
      }
      const exists = state.likes.some((l) => l.postId === postId && l.userId === currentUser.id);
      const post = state.posts.find((p) => p.id === postId);

      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        if (exists) {
          void supabase.from("likes").delete().eq("post_id", postId).eq("user_id", currentUser.id);
        } else {
          void supabase.from("likes").insert({ post_id: postId, user_id: currentUser.id });
          if (post && post.authorId !== currentUser.id) {
            void supabase.from("notifications").insert({
              recipient_id: post.authorId,
              actor_id: currentUser.id,
              type: "like",
              post_id: postId,
            });
          }
        }
      }

      commit((prev) => {
        if (exists) {
          return {
            ...prev,
            likes: prev.likes.filter((l) => !(l.postId === postId && l.userId === currentUser.id)),
          };
        }
        const notifs =
          post && post.authorId !== currentUser.id
            ? [
                {
                  id: uid("notif"),
                  recipientId: post.authorId,
                  actorId: currentUser.id,
                  type: "like" as const,
                  postId,
                  isRead: false,
                  createdAt: new Date().toISOString(),
                },
                ...prev.notifications,
              ]
            : prev.notifications;
        return {
          ...prev,
          likes: [
            ...prev.likes,
            { postId, userId: currentUser.id, createdAt: new Date().toISOString() },
          ],
          notifications: notifs,
        };
      });
    },
    [currentUser, state.likes, state.posts, commit, showToast]
  );

  const addComment = useCallback(
    (postId: string, content: string, parentId: string | null = null): ActionResult => {
      if (!currentUser) return { ok: false, error: "Connecte-toi pour papoter !" };
      const clean = content.trim();
      if (!clean) return { ok: false, error: "Écris un petit mot avant d'envoyer." };
      const commentId = mode === "supabase" ? crypto.randomUUID() : uid("comment");

      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        void (async () => {
          await supabase.from("comments").insert({
            id: commentId,
            post_id: postId,
            author_id: currentUser.id,
            parent_id: parentId,
            content: clean,
          });
          const post = state.posts.find((p) => p.id === postId);
          const parent = parentId ? state.comments.find((c) => c.id === parentId) : undefined;
          if (parent && parent.authorId !== currentUser.id) {
            await supabase.from("notifications").insert({
              recipient_id: parent.authorId,
              actor_id: currentUser.id,
              type: "reply",
              post_id: postId,
              comment_id: commentId,
            });
          } else if (post && post.authorId !== currentUser.id) {
            await supabase.from("notifications").insert({
              recipient_id: post.authorId,
              actor_id: currentUser.id,
              type: "comment",
              post_id: postId,
              comment_id: commentId,
            });
          }
        })();
      }

      commit((prev) => {
        const post = prev.posts.find((p) => p.id === postId);
        const parent = parentId ? prev.comments.find((c) => c.id === parentId) : undefined;
        const newNotifs: AppNotification[] = [];
        if (parent && parent.authorId !== currentUser.id) {
          newNotifs.push({
            id: uid("notif"),
            recipientId: parent.authorId,
            actorId: currentUser.id,
            type: "reply",
            postId,
            commentId,
            isRead: false,
            createdAt: new Date().toISOString(),
          });
        } else if (post && post.authorId !== currentUser.id) {
          newNotifs.push({
            id: uid("notif"),
            recipientId: post.authorId,
            actorId: currentUser.id,
            type: "comment",
            postId,
            commentId,
            isRead: false,
            createdAt: new Date().toISOString(),
          });
        }
        return {
          ...prev,
          comments: [
            ...prev.comments,
            {
              id: commentId,
              postId,
              authorId: currentUser.id,
              parentId,
              content: clean,
              isHidden: false,
              createdAt: new Date().toISOString(),
            },
          ],
          notifications: [
            ...newNotifs,
            ...buildMentionNotifications(prev, clean, currentUser.id, postId, commentId),
            ...prev.notifications,
          ],
        };
      });
      return { ok: true };
    },
    [mode, currentUser, state.posts, state.comments, commit]
  );

  const deleteComment = useCallback(
    (commentId: string): ActionResult => {
      if (!currentUser) return { ok: false, error: "Connecte-toi d'abord." };
      const comment = state.comments.find((c) => c.id === commentId);
      if (!comment) return { ok: false, error: "Commentaire introuvable." };
      if (comment.authorId !== currentUser.id && !currentUser.isAdmin) {
        return { ok: false, error: "Tu ne peux supprimer que tes propres commentaires." };
      }
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        void supabase.from("comments").delete().eq("id", commentId);
      }
      commit((prev) => ({
        ...prev,
        comments: prev.comments.filter((c) => c.id !== commentId && c.parentId !== commentId),
      }));
      showToast("Commentaire supprimé.");
      return { ok: true };
    },
    [currentUser, state.comments, commit, showToast]
  );

  const toggleFollow = useCallback(
    (targetUserId: string) => {
      if (!currentUser || targetUserId === currentUser.id) return;
      const exists = state.follows.some(
        (f) => f.followerId === currentUser.id && f.followingId === targetUserId
      );
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        if (exists) {
          void supabase
            .from("follows")
            .delete()
            .eq("follower_id", currentUser.id)
            .eq("following_id", targetUserId);
        } else {
          void supabase
            .from("follows")
            .insert({ follower_id: currentUser.id, following_id: targetUserId });
          void supabase.from("notifications").insert({
            recipient_id: targetUserId,
            actor_id: currentUser.id,
            type: "follow",
          });
        }
      }
      commit((prev) => {
        if (exists) {
          return {
            ...prev,
            follows: prev.follows.filter(
              (f) => !(f.followerId === currentUser.id && f.followingId === targetUserId)
            ),
          };
        }
        return {
          ...prev,
          follows: [
            ...prev.follows,
            {
              followerId: currentUser.id,
              followingId: targetUserId,
              createdAt: new Date().toISOString(),
            },
          ],
          notifications: [
            {
              id: uid("notif"),
              recipientId: targetUserId,
              actorId: currentUser.id,
              type: "follow",
              isRead: false,
              createdAt: new Date().toISOString(),
            },
            ...prev.notifications,
          ],
        };
      });
    },
    [currentUser, state.follows, commit]
  );

  const toggleFavorite = useCallback(
    (postId: string) => {
      if (!currentUser) return;
      const exists = state.favorites.some(
        (f) => f.userId === currentUser.id && f.postId === postId
      );
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        if (exists) {
          void supabase
            .from("favorites")
            .delete()
            .eq("user_id", currentUser.id)
            .eq("post_id", postId);
        } else {
          void supabase.from("favorites").insert({ user_id: currentUser.id, post_id: postId });
        }
      }
      commit((prev) => {
        if (exists) {
          return {
            ...prev,
            favorites: prev.favorites.filter(
              (f) => !(f.userId === currentUser.id && f.postId === postId)
            ),
          };
        }
        return {
          ...prev,
          favorites: [
            ...prev.favorites,
            { userId: currentUser.id, postId, createdAt: new Date().toISOString() },
          ],
        };
      });
    },
    [currentUser, state.favorites, commit]
  );

  const markNotificationRead = useCallback(
    (id: string) => {
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        void supabase.from("notifications").update({ is_read: true }).eq("id", id);
      }
      commit((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
      }));
    },
    [commit]
  );

  const markAllNotificationsRead = useCallback(() => {
    if (!currentUser) return;
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      void supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("recipient_id", currentUser.id);
    }
    commit((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.recipientId === currentUser.id ? { ...n, isRead: true } : n
      ),
    }));
    showToast("Toutes les notifications sont lues.");
  }, [currentUser, commit, showToast]);

  const toggleBlock = useCallback(
    (targetUserId: string) => {
      if (!currentUser || targetUserId === currentUser.id) return;
      const exists = state.blocks.some(
        (b) => b.blockerId === currentUser.id && b.blockedId === targetUserId
      );
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        if (exists) {
          void supabase
            .from("blocks")
            .delete()
            .eq("blocker_id", currentUser.id)
            .eq("blocked_id", targetUserId);
        } else {
          void supabase
            .from("blocks")
            .insert({ blocker_id: currentUser.id, blocked_id: targetUserId });
        }
      }
      commit((prev) => {
        if (exists) {
          return {
            ...prev,
            blocks: prev.blocks.filter(
              (b) => !(b.blockerId === currentUser.id && b.blockedId === targetUserId)
            ),
          };
        }
        return {
          ...prev,
          blocks: [
            ...prev.blocks,
            {
              blockerId: currentUser.id,
              blockedId: targetUserId,
              createdAt: new Date().toISOString(),
            },
          ],
          follows: prev.follows.filter(
            (f) => !(f.followerId === currentUser.id && f.followingId === targetUserId)
          ),
        };
      });
      showToast("Liste de blocage mise à jour.");
    },
    [currentUser, state.blocks, commit, showToast]
  );

  const createReport = useCallback(
    (targetType: ReportTargetType, targetId: string, reason: string): ActionResult => {
      if (!currentUser) return { ok: false, error: "Connecte-toi pour signaler un contenu." };
      if (reason.trim().length < 3) {
        return { ok: false, error: "Indique brièvement la raison du signalement." };
      }
      const reportId = mode === "supabase" ? crypto.randomUUID() : uid("report");
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        void supabase.from("reports").insert({
          id: reportId,
          reporter_id: currentUser.id,
          target_type: targetType,
          target_id: targetId,
          reason: reason.trim(),
        });
      }
      commit((prev) => ({
        ...prev,
        reports: [
          {
            id: reportId,
            reporterId: currentUser.id,
            targetType,
            targetId,
            reason: reason.trim(),
            status: "open",
            createdAt: new Date().toISOString(),
          },
          ...prev.reports,
        ],
      }));
      showToast("Merci, ton signalement a bien été transmis à l'équipe.");
      return { ok: true };
    },
    [mode, currentUser, commit, showToast]
  );

  const moderateReport = useCallback(
    (reportId: string, status: ReportStatus, adminNote?: string) => {
      if (!currentUser?.isAdmin) return;
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        void supabase
          .from("reports")
          .update({ status, ...(adminNote ? { admin_note: adminNote } : {}) })
          .eq("id", reportId);
      }
      commit((prev) => ({
        ...prev,
        reports: prev.reports.map((r) =>
          r.id === reportId ? { ...r, status, adminNote: adminNote ?? r.adminNote } : r
        ),
      }));
      showToast("Signalement mis à jour.");
    },
    [currentUser, commit, showToast]
  );

  const toggleHidePost = useCallback(
    (postId: string) => {
      if (!currentUser?.isAdmin) return;
      const post = state.posts.find((p) => p.id === postId);
      const nextHidden = !post?.isHidden;
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        void supabase.from("posts").update({ is_hidden: nextHidden }).eq("id", postId);
      }
      commit((prev) => ({
        ...prev,
        posts: prev.posts.map((p) => (p.id === postId ? { ...p, isHidden: nextHidden } : p)),
      }));
      showToast("Visibilité du post mise à jour.");
    },
    [currentUser, state.posts, commit, showToast]
  );

  const toggleHideComment = useCallback(
    (commentId: string) => {
      if (!currentUser?.isAdmin) return;
      const comment = state.comments.find((c) => c.id === commentId);
      const nextHidden = !comment?.isHidden;
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        void supabase.from("comments").update({ is_hidden: nextHidden }).eq("id", commentId);
      }
      commit((prev) => ({
        ...prev,
        comments: prev.comments.map((c) =>
          c.id === commentId ? { ...c, isHidden: nextHidden } : c
        ),
      }));
      showToast("Visibilité du commentaire mise à jour.");
    },
    [currentUser, state.comments, commit, showToast]
  );

  const setFeaturedWeeklyLook = useCallback(
    (postId: string): ActionResult => {
      if (!currentUser?.isAdmin) return { ok: false, error: "Réservé à l'administratrice." };
      const post = state.posts.find((p) => p.id === postId);
      if (!post) return { ok: false, error: "Publication introuvable." };
      if (!post.weeklyLookConsent) {
        return {
          ok: false,
          error: "L'autrice n'a pas encore donné son accord pour la couverture !",
        };
      }
      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        void (async () => {
          await supabase.from("posts").update({ is_featured_cover: false }).neq("id", postId);
          await supabase.from("posts").update({ is_featured_cover: true }).eq("id", postId);
          await supabase.from("notifications").insert({
            recipient_id: post.authorId,
            actor_id: currentUser.id,
            type: "weekly_look",
            post_id: postId,
          });
        })();
      }
      commit((prev) => ({
        ...prev,
        posts: prev.posts.map((p) => ({ ...p, isFeaturedCover: p.id === postId })),
        notifications: [
          {
            id: uid("notif"),
            recipientId: post.authorId,
            actorId: currentUser.id,
            type: "weekly_look",
            postId,
            isRead: false,
            createdAt: new Date().toISOString(),
          },
          ...prev.notifications,
        ],
      }));
      showToast("Nouveau Look de la semaine mis en couverture !");
      return { ok: true };
    },
    [currentUser, state.posts, commit, showToast]
  );

  const value: PapoteContextValue = {
    state,
    mode,
    ready,
    currentUser,
    toast,
    showToast,
    getProfile,
    getProfileByUsername,
    unreadNotificationsCount,
    isBlocked,
    visiblePosts,
    featuredWeeklyLook,
    signUpEmail,
    signInEmail,
    signInGoogle,
    signOut,
    switchDemoAccount,
    updateProfile,
    deleteAccount,
    createPost,
    updatePost,
    deletePost,
    toggleLike,
    addComment,
    deleteComment,
    toggleFollow,
    toggleFavorite,
    markNotificationRead,
    markAllNotificationsRead,
    toggleBlock,
    createReport,
    moderateReport,
    toggleHidePost,
    toggleHideComment,
    setFeaturedWeeklyLook,
  };

  return (
    <PapoteContext.Provider value={value}>
      {children}
      {toast && (
        <div
          role="status"
          className="fixed top-4 left-1/2 z-[100] -translate-x-1/2 rounded-full bg-[#4A1942] px-5 py-2.5 text-sm font-medium text-[#FDF2F6] shadow-xl ring-1 ring-white/20"
        >
          {toast}
        </div>
      )}
    </PapoteContext.Provider>
  );
}

export function usePapote() {
  const ctx = useContext(PapoteContext);
  if (!ctx) throw new Error("usePapote doit être utilisé dans PapoteProvider");
  return ctx;
}
