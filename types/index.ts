import type { User, Game, GameRole, GameRank, UserGamePreference, FriendRequest, Message, Review, Report } from "@prisma/client";

// Extended User type with relations
export type UserWithPreferences = User & {
  preferences: (UserGamePreference & {
    game: Game;
    rank: GameRank | null;
    roles: { role: GameRole }[];
  })[];
};

export type UserCard = {
  id: string;
  username: string | null;
  fullName: string | null;
  image: string | null;
  bio: string | null;
  totalRating: number;
  totalMatches: number;
  isOnline: boolean;
  lastSeen: Date;
  friendshipStatus?: string | null;
  preferences: {
    game: { id: string; name: string; slug: string; icon: string | null };
    rank: { id: string; name: string; tierLevel: number; icon: string | null } | null;
    roles: { id: string; name: string; icon: string | null }[];
    playTime: unknown;
    isMainGame: boolean;
  }[];
};

export type GameWithDetails = Game & {
  roles: GameRole[];
  ranks: GameRank[];
};

export type MessageWithUsers = Message & {
  sender: Pick<User, "id" | "username" | "image">;
  receiver: Pick<User, "id" | "username" | "image">;
};

export type ReviewWithUsers = Review & {
  reviewer: Pick<User, "id" | "username" | "image">;
  reviewed: Pick<User, "id" | "username" | "image">;
  game: Pick<Game, "id" | "name" | "icon">;
};

export type FriendRequestWithUsers = FriendRequest & {
  sender: Pick<User, "id" | "username" | "image" | "isOnline">;
  receiver: Pick<User, "id" | "username" | "image" | "isOnline">;
};

export type ReportWithUsers = Report & {
  reporter: Pick<User, "id" | "username" | "image">;
  reported: Pick<User, "id" | "username" | "image">;
  handledBy: Pick<User, "id" | "username"> | null;
};

// Search / Filter types
export type FindFilters = {
  gameId?: string;
  rankId?: string;
  roleIds?: string[];
  playTime?: string[];
  minRating?: number;
  page?: number;
  limit?: number;
};

// API Response types
export type ApiResponse<T = unknown> = {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
};

export type PaginatedResponse<T> = ApiResponse<{
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}>;
