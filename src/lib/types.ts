export type MediaType = "none" | "image" | "video";

export interface Category {
  slug: string;
  label: string;
  description: string;
  emoji: string;
  accentColor: string;
  sortOrder: number;
}

export interface Profile {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  avatarUrl: string;
  birthDate: string;
  isAdmin: boolean;
  createdAt: string;
}

export interface Post {
  id: string;
  authorId: string;
  categorySlug: string;
  title: string;
  content: string;
  mediaUrls: string[];
  mediaType: MediaType;
  isSponsored: boolean;
  sponsorLabel?: string;
  isWeeklyLookCandidate: boolean;
  weeklyLookConsent: boolean;
  isFeaturedCover: boolean;
  isHidden: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Like {
  postId: string;
  userId: string;
  createdAt: string;
}

export interface CommentItem {
  id: string;
  postId: string;
  authorId: string;
  parentId: string | null;
  content: string;
  isHidden: boolean;
  createdAt: string;
}

export interface Follow {
  followerId: string;
  followingId: string;
  createdAt: string;
}

export interface Favorite {
  userId: string;
  postId: string;
  createdAt: string;
}

export type NotificationType =
  | "like"
  | "comment"
  | "reply"
  | "mention"
  | "follow"
  | "weekly_look";

export interface AppNotification {
  id: string;
  recipientId: string;
  actorId: string;
  type: NotificationType;
  postId?: string;
  commentId?: string;
  isRead: boolean;
  createdAt: string;
}

export interface Block {
  blockerId: string;
  blockedId: string;
  createdAt: string;
}

export type ReportTargetType = "post" | "comment" | "profile";
export type ReportStatus = "open" | "reviewed" | "dismissed" | "actioned";

export interface Report {
  id: string;
  reporterId: string;
  targetType: ReportTargetType;
  targetId: string;
  reason: string;
  status: ReportStatus;
  adminNote?: string;
  createdAt: string;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  hashtag: string;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
}

export interface PapoteStoreState {
  profiles: Profile[];
  posts: Post[];
  likes: Like[];
  comments: CommentItem[];
  follows: Follow[];
  favorites: Favorite[];
  notifications: AppNotification[];
  blocks: Block[];
  reports: Report[];
  challenge: Challenge;
  currentUserId: string | null;
  /** Emails kept private in local demo auth map (never rendered on public profiles) */
  demoEmails: Record<string, string>;
}
