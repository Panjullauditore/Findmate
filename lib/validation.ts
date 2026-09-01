/**
 * Shared Zod validation schemas for server-side input validation.
 * Compatible with Zod v4 API.
 */
import { z } from "zod";

// ─── Auth ────────────────────────────────────────────

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password must be at most 128 characters")
  .regex(/[A-Z]/, "Must contain at least one uppercase letter")
  .regex(/[a-z]/, "Must contain at least one lowercase letter")
  .regex(/[0-9]/, "Must contain at least one number");

export const usernameSchema = z
  .string()
  .min(3, "Username must be at least 3 characters")
  .max(20, "Username must be at most 20 characters")
  .regex(
    /^[a-zA-Z0-9_]+$/,
    "Username can only contain letters, numbers, and underscores"
  );

export const registerSchema = z.object({
  username: usernameSchema,
  email: z.string().email("Invalid email address"),
  password: passwordSchema,
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Format email tidak valid"),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Token tidak valid"),
  password: passwordSchema,
});


// ─── Chat ────────────────────────────────────────────

export const chatMessageSchema = z.object({
  receiverId: z.string().min(1, "receiverId is required"),
  content: z
    .string()
    .min(1, "Message cannot be empty")
    .max(4000, "Message is too long (max 4000 characters)"),
});

export const globalChatSchema = z.object({
  content: z
    .string()
    .min(1, "Message cannot be empty")
    .max(2000, "Message is too long (max 2000 characters)"),
});

// ─── Profile ─────────────────────────────────────────

export const profileUpdateSchema = z.object({
  bio: z.string().max(500, "Bio must be at most 500 characters").optional(),
  image: z.string().url("Invalid image URL").optional(),
  username: usernameSchema.optional(),
});

// ─── Reviews ─────────────────────────────────────────

export const reviewSchema = z.object({
  reviewedId: z.string().min(1, "reviewedId is required"),
  gameId: z.string().min(1, "gameId is required"),
  rating: z.number().int().min(1).max(5),
  comment: z
    .string()
    .max(1000, "Comment is too long (max 1000 characters)")
    .optional()
    .nullable(),
});

// ─── Reports ─────────────────────────────────────────

export const reportSchema = z.object({
  reportedId: z.string().min(1, "reportedId is required"),
  reason: z
    .string()
    .min(1, "Reason is required")
    .max(200, "Reason is too long"),
  description: z
    .string()
    .min(1, "Description is required")
    .max(2000, "Description is too long (max 2000 characters)"),
});

// ─── Friend Requests ─────────────────────────────────

export const friendActionSchema = z.object({
  requestId: z.string().min(1, "requestId is required"),
  action: z.enum(["ACCEPTED", "REJECTED"], "Action must be ACCEPTED or REJECTED"),
});

// ─── Admin ───────────────────────────────────────────

export const adminReportActionSchema = z.object({
  id: z.string().min(1, "Report ID is required"),
  action: z.enum(["DISMISS", "BAN"], "Action must be DISMISS or BAN"),
});

// ─── Helper ──────────────────────────────────────────

/**
 * Extract the first human-readable error message from a Zod v4 error.
 * In Zod v4, errors are in `.issues[].message`.
 */
export function getFirstZodError(error: z.ZodError): string {
  return error.issues?.[0]?.message ?? "Invalid input";
}
