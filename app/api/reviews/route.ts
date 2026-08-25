import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher-server";
import { reviewSchema, getFirstZodError } from "@/lib/validation";
import { sanitizeInput } from "@/lib/sanitize";
import { rateLimit } from "@/lib/rate-limit";

// Create a review for a user
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    // Rate limit: 10 reviews per user per hour
    const { success: allowed } = rateLimit(`review:${session.user.id}`, 10, 60_000 * 60);
    if (!allowed) {
      return NextResponse.json(
        { success: false, message: "Too many reviews. Please try again later." },
        { status: 429 }
      );
    }

    const body = await req.json();

    // Validate with Zod schema
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: getFirstZodError(parsed.error) },
        { status: 400 }
      );
    }

    const { reviewedId, gameId, rating, comment } = parsed.data;
    const reviewerId = session.user.id as string;

    // Prevent self-review
    if (reviewerId === reviewedId) {
      return NextResponse.json(
        { success: false, message: "You cannot review yourself" },
        { status: 400 }
      );
    }

    const sanitizedComment = comment ? sanitizeInput(comment, 1000) : null;

    const existingReview = await prisma.review.findUnique({
      where: {
        reviewerId_reviewedId_gameId: {
          reviewerId,
          reviewedId,
          gameId,
        },
      },
    });

    if (existingReview) {
      return NextResponse.json({ success: false, message: "You have already reviewed this user for this game" }, { status: 409 });
    }

    // C-4: Use $transaction for atomic rating update (prevents race condition)
    const review = await prisma.$transaction(async (tx) => {
      const newReview = await tx.review.create({
        data: {
          reviewerId,
          reviewedId,
          gameId,
          rating,
          comment: sanitizedComment,
        },
      });

      // Aggregate directly in the transaction to prevent stale reads
      const { _avg } = await tx.review.aggregate({
        where: { reviewedId },
        _avg: { rating: true },
      });

      await tx.user.update({
        where: { id: reviewedId },
        data: {
          totalRating: _avg.rating ?? 0,
        },
      });

      return newReview;
    });

    // Trigger notification (outside transaction — non-critical)
    try {
      await pusherServer.trigger(`user-${reviewedId}`, "new-notification", {
        type: "REVIEW",
        message: `${session.user.username} left a ${rating}-star review for you!`,
        data: review,
      });
    } catch (err) {
      console.error("Failed to send review notification:", err);
    }

    return NextResponse.json({ success: true, data: review });
  } catch (error) {
    console.error("Submit review error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}

// Get reviews for current user
export async function GET() {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const reviews = await prisma.review.findMany({
      where: {
        reviewedId: session.user.id
      },
      include: {
        reviewer: {
          select: {
            id: true,
            username: true,
            image: true,
          }
        },
        game: {
          select: {
            id: true,
            name: true,
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json({ success: true, data: reviews });
  } catch (error) {
    console.error("Fetching reviews error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
