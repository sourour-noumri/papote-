import type {
  AppNotification,
  Block,
  Challenge,
  CommentItem,
  Favorite,
  Follow,
  Like,
  MediaType,
  NotificationType,
  Post,
  Profile,
  Report,
  ReportStatus,
  ReportTargetType,
} from "../types";

export function mapProfile(r: Record<string, unknown>): Profile {
  return {
    id: String(r.id),
    username: String(r.username ?? ""),
    displayName: String(r.display_name ?? r.username ?? ""),
    bio: String(r.bio ?? ""),
    avatarUrl: String(r.avatar_url || "/images/makeup.jpg"),
    birthDate: String(r.birth_date ?? "2000-01-01"),
    isAdmin: Boolean(r.is_admin),
    createdAt: String(r.created_at ?? new Date().toISOString()),
  };
}

export function mapPost(r: Record<string, unknown>): Post {
  return {
    id: String(r.id),
    authorId: String(r.author_id),
    categorySlug: String(r.category_slug ?? "makeup"),
    title: String(r.title ?? ""),
    content: String(r.content ?? ""),
    mediaUrls: Array.isArray(r.media_urls) ? r.media_urls.map(String) : [],
    mediaType: (r.media_type as MediaType) || "none",
    isSponsored: Boolean(r.is_sponsored),
    sponsorLabel: r.sponsor_label ? String(r.sponsor_label) : undefined,
    isWeeklyLookCandidate: Boolean(r.is_weekly_look_candidate),
    weeklyLookConsent: Boolean(r.weekly_look_consent),
    isFeaturedCover: Boolean(r.is_featured_cover),
    isHidden: Boolean(r.is_hidden),
    createdAt: String(r.created_at ?? new Date().toISOString()),
    updatedAt: String(r.updated_at ?? new Date().toISOString()),
  };
}

export function mapLike(r: Record<string, unknown>): Like {
  return {
    postId: String(r.post_id),
    userId: String(r.user_id),
    createdAt: String(r.created_at ?? new Date().toISOString()),
  };
}

export function mapComment(r: Record<string, unknown>): CommentItem {
  return {
    id: String(r.id),
    postId: String(r.post_id),
    authorId: String(r.author_id),
    parentId: r.parent_id ? String(r.parent_id) : null,
    content: String(r.content ?? ""),
    isHidden: Boolean(r.is_hidden),
    createdAt: String(r.created_at ?? new Date().toISOString()),
  };
}

export function mapFollow(r: Record<string, unknown>): Follow {
  return {
    followerId: String(r.follower_id),
    followingId: String(r.following_id),
    createdAt: String(r.created_at ?? new Date().toISOString()),
  };
}

export function mapFavorite(r: Record<string, unknown>): Favorite {
  return {
    userId: String(r.user_id),
    postId: String(r.post_id),
    createdAt: String(r.created_at ?? new Date().toISOString()),
  };
}

export function mapNotification(r: Record<string, unknown>): AppNotification {
  return {
    id: String(r.id),
    recipientId: String(r.recipient_id),
    actorId: String(r.actor_id),
    type: (r.type as NotificationType) || "like",
    postId: r.post_id ? String(r.post_id) : undefined,
    commentId: r.comment_id ? String(r.comment_id) : undefined,
    isRead: Boolean(r.is_read),
    createdAt: String(r.created_at ?? new Date().toISOString()),
  };
}

export function mapBlock(r: Record<string, unknown>): Block {
  return {
    blockerId: String(r.blocker_id),
    blockedId: String(r.blocked_id),
    createdAt: String(r.created_at ?? new Date().toISOString()),
  };
}

export function mapReport(r: Record<string, unknown>): Report {
  return {
    id: String(r.id),
    reporterId: String(r.reporter_id),
    targetType: (r.target_type as ReportTargetType) || "post",
    targetId: String(r.target_id),
    reason: String(r.reason ?? ""),
    status: (r.status as ReportStatus) || "open",
    adminNote: r.admin_note ? String(r.admin_note) : undefined,
    createdAt: String(r.created_at ?? new Date().toISOString()),
  };
}

export function mapChallenge(r: Record<string, unknown>): Challenge {
  return {
    id: String(r.id),
    title: String(r.title ?? ""),
    description: String(r.description ?? ""),
    hashtag: String(r.hashtag ?? "#Papote"),
    startsAt: String(r.starts_at ?? new Date().toISOString()),
    endsAt: String(r.ends_at ?? new Date().toISOString()),
    isActive: Boolean(r.is_active),
  };
}
