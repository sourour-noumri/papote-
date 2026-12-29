"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Ban,
  Bookmark,
  Crown,
  Flag,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Send,
  Share2,
  Trash2,
  UserPlus,
  UserCheck,
  X,
} from "lucide-react";
import { formatRelativeDate, getCategory } from "@/lib/constants";
import type { Post } from "@/lib/types";
import { usePapote } from "./PapoteProvider";
import { RichText } from "./RichText";
import { MentionTextarea } from "./MentionTextarea";

export function PostCard({
  post,
  defaultShowComments = false,
}: {
  post: Post;
  defaultShowComments?: boolean;
}) {
  const {
    state,
    currentUser,
    getProfile,
    toggleLike,
    addComment,
    deleteComment,
    toggleFollow,
    toggleFavorite,
    deletePost,
    toggleBlock,
    createReport,
    showToast,
  } = usePapote();

  const author = getProfile(post.authorId);
  const category = getCategory(post.categorySlug);

  const [showComments, setShowComments] = useState(defaultShowComments);
  const [showLikersModal, setShowLikersModal] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showReportModal, setShowReportModal] = useState<{
    type: "post" | "comment";
    id: string;
  } | null>(null);
  const [reportReason, setReportReason] = useState("");
  const [commentText, setCommentText] = useState("");
  const [replyTo, setReplyTo] = useState<{ id: string; username: string } | null>(null);
  const [showShareSheet, setShowShareSheet] = useState(false);

  const postLikes = useMemo(
    () => state.likes.filter((l) => l.postId === post.id),
    [state.likes, post.id]
  );
  const isLiked = currentUser ? postLikes.some((l) => l.userId === currentUser.id) : false;
  const isFavorited = currentUser
    ? state.favorites.some((f) => f.userId === currentUser.id && f.postId === post.id)
    : false;
  const isFollowing =
    currentUser && author
      ? state.follows.some(
          (f) => f.followerId === currentUser.id && f.followingId === author.id
        )
      : false;
  const isOwner = currentUser?.id === post.authorId;

  const visibleComments = useMemo(() => {
    return state.comments
      .filter((c) => c.postId === post.id)
      .filter((c) => !c.isHidden || currentUser?.isAdmin || c.authorId === currentUser?.id)
      .filter(
        (c) =>
          !currentUser ||
          !state.blocks.some((b) => b.blockerId === currentUser.id && b.blockedId === c.authorId)
      )
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }, [state.comments, state.blocks, post.id, currentUser]);

  const topComments = visibleComments.filter((c) => !c.parentId);
  const repliesFor = (parentId: string) =>
    visibleComments.filter((c) => c.parentId === parentId);

  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addComment(post.id, commentText, replyTo?.id ?? null);
    if (res.ok) {
      setCommentText("");
      setReplyTo(null);
      setShowComments(true);
    } else if (res.error) {
      showToast(res.error);
    }
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showReportModal) return;
    const res = createReport(showReportModal.type, showReportModal.id, reportReason);
    if (res.ok) {
      setReportReason("");
      setShowReportModal(null);
    } else if (res.error) {
      showToast(res.error);
    }
  };

  const shareUrl =
    typeof window !== "undefined" ? `${window.location.origin}/post/${post.id}` : `/post/${post.id}`;

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(`${post.title} — ${shareUrl}`);
      showToast("Lien copié ! Prêt pour Instagram ou TikTok ✨");
    } catch {
      showToast("Copie impossible sur ce navigateur.");
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: post.title,
          text: `${post.title} — sur Papote`,
          url: shareUrl,
        });
        return;
      } catch {
        // user cancelled
      }
    }
    setShowShareSheet(true);
  };

  if (!author) return null;

  return (
    <article className="mag-card overflow-hidden rounded-3xl">
      {/* En-tête autrice + rubrique */}
      <div className="flex items-start justify-between gap-2 px-4 pt-4 pb-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link
            href={`/profil/${author.username}`}
            className="h-10 w-10 shrink-0 overflow-hidden rounded-full ring-2 ring-[#C2185B]/20"
          >
            <img
              src={author.avatarUrl}
              alt={author.displayName}
              className="h-full w-full object-cover"
            />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <Link
                href={`/profil/${author.username}`}
                className="truncate text-sm font-semibold text-[#2C1028] hover:text-[#C2185B]"
              >
                {author.displayName}
              </Link>
              <span className="text-[11px] text-[#6E4F68]">@{author.username}</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-[#6E4F68]">
              <span>{formatRelativeDate(post.createdAt)}</span>
              <span>•</span>
              <Link
                href={`/?rubrique=${category.slug}`}
                className="font-medium text-[#C2185B] hover:underline"
              >
                {category.emoji} {category.label}
              </Link>
            </div>
          </div>
        </div>

        <div className="relative flex shrink-0 items-center gap-1">
          {!isOwner && currentUser && (
            <button
              type="button"
              onClick={() => toggleFollow(author.id)}
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                isFollowing
                  ? "bg-[#FDF2F6] text-[#4A1942] ring-1 ring-[#C2185B]/25"
                  : "bg-[#C2185B] text-white hover:bg-[#9C144A]"
              }`}
            >
              {isFollowing ? (
                <>
                  <UserCheck className="h-3 w-3" />
                  <span>Abonnée</span>
                </>
              ) : (
                <>
                  <UserPlus className="h-3 w-3" />
                  <span>Suivre</span>
                </>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowMenu((v) => !v)}
            aria-label="Options du post"
            className="rounded-full p-1.5 text-[#6E4F68] transition hover:bg-[#FDF2F6]"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>

          {showMenu && (
            <div className="absolute top-9 right-0 z-20 w-48 overflow-hidden rounded-2xl border border-[#C2185B]/15 bg-[#FFFAFB] py-1 shadow-xl">
              {isOwner && (
                <>
                  <Link
                    href={`/publier?edit=${post.id}`}
                    onClick={() => setShowMenu(false)}
                    className="flex w-full items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#2C1028] hover:bg-[#FDF2F6]"
                  >
                    <Pencil className="h-3.5 w-3.5 text-[#C2185B]" />
                    Modifier mon post
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMenu(false);
                      if (window.confirm("Supprimer cette publication ?")) {
                        deletePost(post.id);
                      }
                    }}
                    className="flex w-full items-center gap-2 px-3.5 py-2 text-xs font-medium text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Supprimer
                  </button>
                </>
              )}
              {!isOwner && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMenu(false);
                      setShowReportModal({ type: "post", id: post.id });
                    }}
                    className="flex w-full items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#4A1942] hover:bg-[#FDF2F6]"
                  >
                    <Flag className="h-3.5 w-3.5 text-[#C2185B]" />
                    Signaler ce post
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMenu(false);
                      toggleBlock(author.id);
                    }}
                    className="flex w-full items-center gap-2 px-3.5 py-2 text-xs font-medium text-red-700 hover:bg-red-50"
                  >
                    <Ban className="h-3.5 w-3.5" />
                    Bloquer @{author.username}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Badges éditoriaux / partenariat / look de la semaine */}
      {(post.isSponsored || post.isFeaturedCover || post.isHidden) && (
        <div className="flex flex-wrap gap-1.5 px-4 pb-2">
          {post.isSponsored && (
            <span className="inline-flex items-center rounded-full bg-[#4A1942] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#FDF2F6]">
              Publicité · {post.sponsorLabel || "Partenariat"}
            </span>
          )}
          {post.isFeaturedCover && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FCE4EC] px-2.5 py-0.5 text-[10px] font-semibold text-[#C2185B]">
              <Crown className="h-3 w-3" />
              Look de la semaine
            </span>
          )}
          {post.isHidden && (
            <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-semibold text-amber-900">
              Masqué par la modération
            </span>
          )}
        </div>
      )}

      {/* Titre & texte magazine */}
      <div className="px-4 pb-3">
        <Link href={`/post/${post.id}`}>
          <h3 className="font-editorial text-[21px] leading-snug font-bold text-[#2C1028] transition hover:text-[#C2185B]">
            {post.title}
          </h3>
        </Link>
        <div className="mt-1.5 text-[14px] text-[#3F233B]">
          <RichText text={post.content} />
        </div>
      </div>

      {/* Médias (photo / vidéo) */}
      {post.mediaUrls.length > 0 && (
        <div className="px-3 pb-3">
          {post.mediaType === "video" ? (
            <video
              src={post.mediaUrls[0]}
              controls
              playsInline
              className="max-h-[460px] w-full rounded-2xl bg-[#2C1028] object-cover"
            />
          ) : (
            <div
              className={`grid gap-1.5 ${
                post.mediaUrls.length > 1 ? "grid-cols-2" : "grid-cols-1"
              }`}
            >
              {post.mediaUrls.map((url, idx) => (
                <img
                  key={idx}
                  src={url}
                  alt={post.title}
                  className="max-h-[440px] w-full rounded-2xl object-cover"
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Barre d'interactions */}
      <div className="flex items-center justify-between border-t border-[#C2185B]/10 px-4 py-2.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => toggleLike(post.id)}
            className={`flex items-center gap-1.5 text-xs font-semibold transition ${
              isLiked ? "text-[#C2185B]" : "text-[#4A1942] hover:text-[#C2185B]"
            }`}
          >
            <Heart className={`h-5 w-5 ${isLiked ? "fill-[#C2185B]" : ""}`} />
            <span>{postLikes.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowComments((v) => !v)}
            className="flex items-center gap-1.5 text-xs font-semibold text-[#4A1942] transition hover:text-[#C2185B]"
          >
            <MessageCircle className="h-5 w-5" />
            <span>{visibleComments.length}</span>
          </button>

          <button
            type="button"
            onClick={handleNativeShare}
            aria-label="Partager"
            className="flex items-center gap-1 text-xs font-semibold text-[#4A1942] transition hover:text-[#C2185B]"
          >
            <Share2 className="h-[18px] w-[18px]" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => toggleFavorite(post.id)}
          aria-label="Enregistrer en favori"
          className={`transition ${
            isFavorited ? "text-[#C2185B]" : "text-[#6E4F68] hover:text-[#C2185B]"
          }`}
        >
          <Bookmark className={`h-5 w-5 ${isFavorited ? "fill-[#C2185B]" : ""}`} />
        </button>
      </div>

      {/* Liste visible des personnes qui ont aimé */}
      {postLikes.length > 0 && (
        <div className="px-4 pb-2.5">
          <button
            type="button"
            onClick={() => setShowLikersModal(true)}
            className="flex items-center gap-2 text-[11px] text-[#6E4F68] hover:text-[#C2185B]"
          >
            <span className="flex -space-x-1.5">
              {postLikes.slice(0, 3).map((l) => {
                const liker = getProfile(l.userId);
                if (!liker) return null;
                return (
                  <img
                    key={l.userId}
                    src={liker.avatarUrl}
                    alt={liker.displayName}
                    className="h-5 w-5 rounded-full object-cover ring-2 ring-[#FFFAFB]"
                  />
                );
              })}
            </span>
            <span>
              Aimé par{" "}
              <strong className="font-semibold text-[#2C1028]">
                {getProfile(postLikes[0].userId)?.displayName ?? "une copine"}
              </strong>
              {postLikes.length > 1
                ? ` et ${postLikes.length - 1} autre${postLikes.length > 2 ? "s" : ""}`
                : ""}
            </span>
          </button>
        </div>
      )}

      {/* Commentaires et réponses */}
      {showComments && (
        <div className="border-t border-[#C2185B]/10 bg-[#FDF2F6]/60 px-4 py-3">
          {topComments.length === 0 ? (
            <p className="pb-2 text-xs text-[#6E4F68]">
              Sois la première à papoter sous cette publication 💕
            </p>
          ) : (
            <div className="space-y-3 pb-3">
              {topComments.map((comment) => {
                const cAuthor = getProfile(comment.authorId);
                const replies = repliesFor(comment.id);
                if (!cAuthor) return null;
                return (
                  <div key={comment.id} className="space-y-2">
                    <div className="flex gap-2">
                      <Link href={`/profil/${cAuthor.username}`} className="shrink-0">
                        <img
                          src={cAuthor.avatarUrl}
                          alt={cAuthor.displayName}
                          className="h-7 w-7 rounded-full object-cover"
                        />
                      </Link>
                      <div className="min-w-0 flex-1 rounded-2xl bg-white px-3 py-2 text-xs shadow-xs">
                        <div className="flex items-center justify-between gap-2">
                          <Link
                            href={`/profil/${cAuthor.username}`}
                            className="font-semibold text-[#2C1028] hover:text-[#C2185B]"
                          >
                            {cAuthor.displayName}{" "}
                            <span className="font-normal text-[#6E4F68]">@{cAuthor.username}</span>
                          </Link>
                          <span className="text-[10px] text-[#6E4F68]">
                            {formatRelativeDate(comment.createdAt)}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[#3F233B]">
                          <RichText text={comment.content} />
                        </div>
                        <div className="mt-1.5 flex items-center gap-3 text-[10px] font-semibold text-[#6E4F68]">
                          <button
                            type="button"
                            onClick={() => {
                              setReplyTo({ id: comment.id, username: cAuthor.username });
                              setCommentText(`@${cAuthor.username} `);
                            }}
                            className="hover:text-[#C2185B]"
                          >
                            Répondre
                          </button>
                          {currentUser?.id !== comment.authorId ? (
                            <button
                              type="button"
                              onClick={() =>
                                setShowReportModal({ type: "comment", id: comment.id })
                              }
                              className="hover:text-[#C2185B]"
                            >
                              Signaler
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => deleteComment(comment.id)}
                              className="text-red-600 hover:underline"
                            >
                              Supprimer
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Réponses imbriquées */}
                    {replies.length > 0 && (
                      <div className="ml-8 space-y-2 border-l-2 border-[#C2185B]/15 pl-2.5">
                        {replies.map((reply) => {
                          const rAuthor = getProfile(reply.authorId);
                          if (!rAuthor) return null;
                          return (
                            <div key={reply.id} className="flex gap-2">
                              <Link href={`/profil/${rAuthor.username}`} className="shrink-0">
                                <img
                                  src={rAuthor.avatarUrl}
                                  alt={rAuthor.displayName}
                                  className="h-6 w-6 rounded-full object-cover"
                                />
                              </Link>
                              <div className="min-w-0 flex-1 rounded-2xl bg-white/90 px-3 py-1.5 text-xs">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-semibold text-[#2C1028]">
                                    {rAuthor.displayName}
                                  </span>
                                  <span className="text-[10px] text-[#6E4F68]">
                                    {formatRelativeDate(reply.createdAt)}
                                  </span>
                                </div>
                                <div className="mt-0.5 text-[#3F233B]">
                                  <RichText text={reply.content} />
                                </div>
                                {currentUser?.id === reply.authorId && (
                                  <button
                                    type="button"
                                    onClick={() => deleteComment(reply.id)}
                                    className="mt-1 text-[10px] font-semibold text-red-600 hover:underline"
                                  >
                                    Supprimer
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Formulaire commentaire avec suggestions @pseudo */}
          <form onSubmit={handleSendComment} className="space-y-1.5">
            {replyTo && (
              <div className="flex items-center justify-between rounded-xl bg-[#FCE4EC] px-3 py-1 text-[11px] text-[#4A1942]">
                <span>Réponse à @{replyTo.username}</span>
                <button
                  type="button"
                  onClick={() => {
                    setReplyTo(null);
                    setCommentText("");
                  }}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
            <div className="flex items-end gap-2">
              <MentionTextarea
                value={commentText}
                onChange={setCommentText}
                rows={1}
                placeholder="Écris un commentaire (tape @ pour mentionner)..."
                className="min-h-[40px] py-2"
              />
              <button
                type="submit"
                aria-label="Envoyer le commentaire"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C2185B] text-white transition hover:bg-[#9C144A]"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal liste des J'aime */}
      {showLikersModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 sm:items-center">
          <div className="w-full max-w-sm rounded-3xl bg-[#FFFAFB] p-5 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="font-editorial text-xl font-bold text-[#4A1942]">
                Elles ont aimé ({postLikes.length})
              </h4>
              <button
                type="button"
                onClick={() => setShowLikersModal(false)}
                className="rounded-full p-1 text-[#6E4F68] hover:bg-[#FDF2F6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="max-h-64 space-y-2.5 overflow-y-auto">
              {postLikes.map((like) => {
                const u = getProfile(like.userId);
                if (!u) return null;
                return (
                  <Link
                    key={like.userId}
                    href={`/profil/${u.username}`}
                    onClick={() => setShowLikersModal(false)}
                    className="flex items-center gap-3 rounded-2xl p-2 hover:bg-[#FDF2F6]"
                  >
                    <img
                      src={u.avatarUrl}
                      alt={u.displayName}
                      className="h-9 w-9 rounded-full object-cover"
                    />
                    <div>
                      <div className="text-sm font-semibold text-[#2C1028]">{u.displayName}</div>
                      <div className="text-xs text-[#C2185B]">@{u.username}</div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Modal de partage TikTok / Instagram / WhatsApp */}
      {showShareSheet && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 sm:items-center">
          <div className="w-full max-w-sm rounded-3xl bg-[#FFFAFB] p-5 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="font-editorial text-xl font-bold text-[#4A1942]">Partager ce post</h4>
              <button
                type="button"
                onClick={() => setShowShareSheet(false)}
                className="rounded-full p-1 text-[#6E4F68] hover:bg-[#FDF2F6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mb-4 text-xs text-[#6E4F68]">
              Le lien génère un aperçu magazine prêt pour WhatsApp, Instagram et TikTok.
            </p>
            <div className="grid gap-2">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`${post.title} — ${shareUrl}`)}`}
                target="_blank"
                rel="noreferrer"
                className="rounded-2xl bg-[#4A1942] px-4 py-3 text-center text-sm font-semibold text-white hover:bg-[#6A285F]"
              >
                Partager sur WhatsApp
              </a>
              <button
                type="button"
                onClick={() => {
                  handleCopyShare();
                  setShowShareSheet(false);
                }}
                className="rounded-2xl bg-[#FCE4EC] px-4 py-3 text-sm font-semibold text-[#C2185B] hover:bg-[#F8BBD0]/60"
              >
                Copier le lien (Instagram / TikTok)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de signalement */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 sm:items-center">
          <form
            onSubmit={handleReportSubmit}
            className="w-full max-w-sm rounded-3xl bg-[#FFFAFB] p-5 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <h4 className="font-editorial text-xl font-bold text-[#4A1942]">
                Signaler ce contenu
              </h4>
              <button
                type="button"
                onClick={() => setShowReportModal(null)}
                className="rounded-full p-1 text-[#6E4F68] hover:bg-[#FDF2F6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mb-3 text-xs text-[#6E4F68]">
              Explique-nous ce qui ne va pas (moquerie, harcèlement, spam, pub non déclarée...).
            </p>
            <textarea
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              rows={3}
              required
              placeholder="Décris la raison du signalement..."
              className="w-full rounded-2xl border border-[#C2185B]/20 bg-white p-3 text-sm focus:border-[#C2185B] focus:outline-none"
            />
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => setShowReportModal(null)}
                className="flex-1 rounded-full border border-[#C2185B]/20 py-2.5 text-xs font-semibold text-[#4A1942]"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="flex-1 rounded-full bg-[#C2185B] py-2.5 text-xs font-semibold text-white hover:bg-[#9C144A]"
              >
                Envoyer
              </button>
            </div>
          </form>
        </div>
      )}
    </article>
  );
}
