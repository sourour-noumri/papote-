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
      showToast("Lien copié ! Prêt pour Instagram ou TikTok.");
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
    <article className="mag-card overflow-hidden rounded-[24px]">
      {/* En-tête épuré façon Instagram × Presse */}
      <div className="flex items-center justify-between gap-2 px-4 pt-4 pb-3">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href={`/profil/${encodeURIComponent(author.username)}`}
            className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[#EDE0E6]"
          >
            <img
              src={author.avatarUrl}
              alt={author.displayName}
              className="h-full w-full object-cover"
            />
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Link
                href={`/profil/${encodeURIComponent(author.username)}`}
                className="truncate text-[14px] font-bold text-[#1D0C19] hover:text-[#B81457]"
              >
                {author.displayName}
              </Link>
              {!isOwner && currentUser && (
                <>
                  <span className="text-[#C8B7C2]">·</span>
                  <button
                    type="button"
                    onClick={() => toggleFollow(author.id)}
                    className={`text-[12px] font-semibold transition ${
                      isFollowing ? "text-[#665061]" : "text-[#B81457] hover:underline"
                    }`}
                  >
                    {isFollowing ? "Abonnée" : "Suivre"}
                  </button>
                </>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-[12px] text-[#665061]">
              <span>{formatRelativeDate(post.createdAt)}</span>
              <span>·</span>
              <Link
                href={`/?rubrique=${category.slug}`}
                className="font-medium text-[#59264F] hover:text-[#B81457]"
              >
                {category.label}
              </Link>
            </div>
          </div>
        </div>

        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setShowMenu((v) => !v)}
            aria-label="Options du post"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#665061] transition hover:bg-[#FCF7F9] hover:text-[#1D0C19]"
          >
            <MoreHorizontal className="h-5 w-5" />
          </button>

          {showMenu && (
            <div className="absolute top-10 right-0 z-20 w-52 overflow-hidden rounded-2xl border border-[#EDE0E6] bg-white py-1.5 shadow-xl">
              {isOwner && (
                <>
                  <Link
                    href={`/publier?edit=${post.id}`}
                    onClick={() => setShowMenu(false)}
                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-[13px] font-medium text-[#1D0C19] hover:bg-[#FCF7F9]"
                  >
                    <Pencil className="h-4 w-4 text-[#B81457]" />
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
                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-[13px] font-medium text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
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
                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-[13px] font-medium text-[#1D0C19] hover:bg-[#FCF7F9]"
                  >
                    <Flag className="h-4 w-4 text-[#B81457]" />
                    Signaler ce post
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowMenu(false);
                      toggleBlock(author.id);
                    }}
                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-[13px] font-medium text-red-700 hover:bg-red-50"
                  >
                    <Ban className="h-4 w-4" />
                    Bloquer {author.username}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Médias pleine largeur (photo / vidéo) — Impact visuel maximal */}
      {post.mediaUrls.length > 0 && (
        <div className="bg-[#F6E6ED]">
          {post.mediaType === "video" ? (
            <video
              src={post.mediaUrls[0]}
              controls
              playsInline
              className="max-h-[520px] w-full bg-[#1D0C19] object-cover"
            />
          ) : (
            <div
              className={`grid gap-0.5 ${
                post.mediaUrls.length > 1 ? "grid-cols-2" : "grid-cols-1"
              }`}
            >
              {post.mediaUrls.map((url, idx) => (
                <img
                  key={idx}
                  src={url}
                  alt={post.title}
                  className="max-h-[520px] w-full object-cover"
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Corps éditorial ultra lisible */}
      <div className="px-4 pt-3.5 pb-3">
        {(post.isSponsored || post.isFeaturedCover || post.isHidden) && (
          <div className="mb-2 flex flex-wrap gap-1.5">
            {post.isSponsored && (
              <span className="inline-flex items-center rounded-md bg-[#34112E] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                Publicité · {post.sponsorLabel || "Partenariat"}
              </span>
            )}
            {post.isFeaturedCover && (
              <span className="inline-flex items-center gap-1 rounded-md bg-[#F6E6ED] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#B81457]">
                <Crown className="h-3 w-3" />
                Look de la semaine
              </span>
            )}
            {post.isHidden && (
              <span className="inline-flex items-center rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                Masqué par la modération
              </span>
            )}
          </div>
        )}

        <Link href={`/post/${post.id}`}>
          <h3 className="font-editorial text-[23px] leading-[1.18] font-bold tracking-tight text-[#1D0C19] transition hover:text-[#B81457]">
            {post.title}
          </h3>
        </Link>
        <div className="mt-2 text-[15px] leading-[1.6] text-[#2F1B2A]">
          <RichText text={post.content} />
        </div>
      </div>

      {/* Barre d'interactions nette & tactile */}
      <div className="flex items-center justify-between border-t border-[#EDE0E6]/80 px-3 py-1.5">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => toggleLike(post.id)}
            className={`inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold transition ${
              isLiked
                ? "text-[#B81457]"
                : "text-[#2F1B2A] hover:bg-[#FCF7F9] hover:text-[#B81457]"
            }`}
          >
            <Heart className={`h-[21px] w-[21px] ${isLiked ? "fill-[#B81457]" : ""}`} />
            <span>{postLikes.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowComments((v) => !v)}
            className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-[#2F1B2A] transition hover:bg-[#FCF7F9] hover:text-[#B81457]"
          >
            <MessageCircle className="h-[21px] w-[21px]" />
            <span>{visibleComments.length}</span>
          </button>

          <button
            type="button"
            onClick={handleNativeShare}
            aria-label="Partager"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#2F1B2A] transition hover:bg-[#FCF7F9] hover:text-[#B81457]"
          >
            <Share2 className="h-[19px] w-[19px]" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => toggleFavorite(post.id)}
          aria-label="Enregistrer en favori"
          className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-[#FCF7F9] ${
            isFavorited ? "text-[#B81457]" : "text-[#2F1B2A] hover:text-[#B81457]"
          }`}
        >
          <Bookmark className={`h-[20px] w-[20px] ${isFavorited ? "fill-[#B81457]" : ""}`} />
        </button>
      </div>

      {/* Liste des J'aime */}
      {postLikes.length > 0 && (
        <div className="px-4 pb-3">
          <button
            type="button"
            onClick={() => setShowLikersModal(true)}
            className="flex items-center gap-2 text-[12px] text-[#665061] hover:text-[#B81457]"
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
                    className="h-5 w-5 rounded-full object-cover ring-2 ring-white"
                  />
                );
              })}
            </span>
            <span>
              Aimé par{" "}
              <strong className="font-semibold text-[#1D0C19]">
                {getProfile(postLikes[0].userId)?.displayName ?? "une copine"}
              </strong>
              {postLikes.length > 1
                ? ` et ${postLikes.length - 1} autre${postLikes.length > 2 ? "s" : ""}`
                : ""}
            </span>
          </button>
        </div>
      )}

      {/* Commentaires & réponses aérés */}
      {showComments && (
        <div className="border-t border-[#EDE0E6] bg-[#FCF7F9] px-4 py-4">
          {topComments.length === 0 ? (
            <p className="pb-3 text-[13px] text-[#665061]">
              Sois la première à réagir sous cette publication.
            </p>
          ) : (
            <div className="space-y-3.5 pb-4">
              {topComments.map((comment) => {
                const cAuthor = getProfile(comment.authorId);
                const replies = repliesFor(comment.id);
                if (!cAuthor) return null;
                return (
                  <div key={comment.id} className="space-y-2">
                    <div className="flex gap-2.5">
                      <Link
                        href={`/profil/${encodeURIComponent(cAuthor.username)}`}
                        className="shrink-0"
                      >
                        <img
                          src={cAuthor.avatarUrl}
                          alt={cAuthor.displayName}
                          className="h-8 w-8 rounded-full border border-[#EDE0E6] object-cover"
                        />
                      </Link>
                      <div className="min-w-0 flex-1 rounded-2xl border border-[#EDE0E6] bg-white px-3.5 py-2.5 text-[13px]">
                        <div className="flex items-center justify-between gap-2">
                          <Link
                            href={`/profil/${encodeURIComponent(cAuthor.username)}`}
                            className="font-bold text-[#1D0C19] hover:text-[#B81457]"
                          >
                            {cAuthor.displayName}
                          </Link>
                          <span className="text-[11px] text-[#665061]">
                            {formatRelativeDate(comment.createdAt)}
                          </span>
                        </div>
                        <div className="mt-1 text-[#2F1B2A]">
                          <RichText text={comment.content} />
                        </div>
                        <div className="mt-2 flex items-center gap-4 text-[11px] font-semibold text-[#665061]">
                          <button
                            type="button"
                            onClick={() => {
                              setReplyTo({ id: comment.id, username: cAuthor.username });
                              setCommentText(`@${cAuthor.username} `);
                            }}
                            className="hover:text-[#B81457]"
                          >
                            Répondre
                          </button>
                          {currentUser?.id !== comment.authorId ? (
                            <button
                              type="button"
                              onClick={() =>
                                setShowReportModal({ type: "comment", id: comment.id })
                              }
                              className="hover:text-[#B81457]"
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

                    {replies.length > 0 && (
                      <div className="ml-9 space-y-2 border-l-2 border-[#EDE0E6] pl-3">
                        {replies.map((reply) => {
                          const rAuthor = getProfile(reply.authorId);
                          if (!rAuthor) return null;
                          return (
                            <div key={reply.id} className="flex gap-2">
                              <Link
                                href={`/profil/${encodeURIComponent(rAuthor.username)}`}
                                className="shrink-0"
                              >
                                <img
                                  src={rAuthor.avatarUrl}
                                  alt={rAuthor.displayName}
                                  className="h-6 w-6 rounded-full object-cover"
                                />
                              </Link>
                              <div className="min-w-0 flex-1 rounded-2xl border border-[#EDE0E6] bg-white px-3 py-2 text-[13px]">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-bold text-[#1D0C19]">
                                    {rAuthor.displayName}
                                  </span>
                                  <span className="text-[11px] text-[#665061]">
                                    {formatRelativeDate(reply.createdAt)}
                                  </span>
                                </div>
                                <div className="mt-0.5 text-[#2F1B2A]">
                                  <RichText text={reply.content} />
                                </div>
                                {currentUser?.id === reply.authorId && (
                                  <button
                                    type="button"
                                    onClick={() => deleteComment(reply.id)}
                                    className="mt-1 text-[11px] font-semibold text-red-600 hover:underline"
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

          <form onSubmit={handleSendComment} className="space-y-2">
            {replyTo && (
              <div className="flex items-center justify-between rounded-xl bg-[#F6E6ED] px-3 py-1.5 text-[12px] font-medium text-[#34112E]">
                <span>Réponse à {replyTo.username}</span>
                <button
                  type="button"
                  onClick={() => {
                    setReplyTo(null);
                    setCommentText("");
                  }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
            <div className="flex items-end gap-2">
              <MentionTextarea
                value={commentText}
                onChange={setCommentText}
                rows={1}
                placeholder="Ajouter un commentaire..."
                className="min-h-[42px] py-2.5 text-[13px]"
              />
              <button
                type="submit"
                aria-label="Envoyer le commentaire"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#B81457] text-white transition hover:bg-[#910E44]"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal liste des J'aime */}
      {showLikersModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#1D0C19]/45 p-3 backdrop-blur-xs sm:items-center">
          <div className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl">
            <div className="mb-3 flex items-center justify-between border-b border-[#EDE0E6] pb-3">
              <h4 className="font-editorial text-xl font-bold text-[#1D0C19]">
                J&apos;aime ({postLikes.length})
              </h4>
              <button
                type="button"
                onClick={() => setShowLikersModal(false)}
                className="rounded-full p-1 text-[#665061] hover:bg-[#FCF7F9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="max-h-64 space-y-2 overflow-y-auto">
              {postLikes.map((like) => {
                const u = getProfile(like.userId);
                if (!u) return null;
                return (
                  <Link
                    key={like.userId}
                    href={`/profil/${encodeURIComponent(u.username)}`}
                    onClick={() => setShowLikersModal(false)}
                    className="flex items-center gap-3 rounded-2xl p-2 hover:bg-[#FCF7F9]"
                  >
                    <img
                      src={u.avatarUrl}
                      alt={u.displayName}
                      className="h-10 w-10 rounded-full border border-[#EDE0E6] object-cover"
                    />
                    <div>
                      <div className="text-sm font-bold text-[#1D0C19]">{u.displayName}</div>
                      <div className="text-xs text-[#665061]">{u.username}</div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Modal partage */}
      {showShareSheet && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#1D0C19]/45 p-3 backdrop-blur-xs sm:items-center">
          <div className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="font-editorial text-xl font-bold text-[#1D0C19]">Partager ce post</h4>
              <button
                type="button"
                onClick={() => setShowShareSheet(false)}
                className="rounded-full p-1 text-[#665061] hover:bg-[#FCF7F9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mb-4 text-xs text-[#665061]">
              Partage ce post avec un aperçu magazine sur WhatsApp, Instagram ou TikTok.
            </p>
            <div className="grid gap-2">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`${post.title} — ${shareUrl}`)}`}
                target="_blank"
                rel="noreferrer"
                className="rounded-2xl bg-[#34112E] px-4 py-3 text-center text-sm font-semibold text-white hover:bg-[#59264F]"
              >
                Partager sur WhatsApp
              </a>
              <button
                type="button"
                onClick={() => {
                  handleCopyShare();
                  setShowShareSheet(false);
                }}
                className="rounded-2xl border border-[#EDE0E6] bg-[#FCF7F9] px-4 py-3 text-sm font-semibold text-[#B81457] hover:bg-[#F6E6ED]"
              >
                Copier le lien (Instagram / TikTok)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal signalement */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#1D0C19]/45 p-3 backdrop-blur-xs sm:items-center">
          <form
            onSubmit={handleReportSubmit}
            className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <h4 className="font-editorial text-xl font-bold text-[#1D0C19]">
                Signaler ce contenu
              </h4>
              <button
                type="button"
                onClick={() => setShowReportModal(null)}
                className="rounded-full p-1 text-[#665061] hover:bg-[#FCF7F9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mb-3 text-xs text-[#665061]">
              Explique-nous le problème (moquerie, harcèlement, spam, pub non déclarée...).
            </p>
            <textarea
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              rows={3}
              required
              placeholder="Décris la raison du signalement..."
              className="w-full rounded-2xl border border-[#EDE0E6] bg-[#FCF7F9] p-3 text-sm focus:border-[#B81457] focus:bg-white focus:outline-none"
            />
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => setShowReportModal(null)}
                className="flex-1 rounded-full border border-[#EDE0E6] py-2.5 text-xs font-semibold text-[#1D0C19]"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="flex-1 rounded-full bg-[#B81457] py-2.5 text-xs font-semibold text-white hover:bg-[#910E44]"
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
