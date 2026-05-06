import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher-server";

// Create a review for a user
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { reviewedId, gameId, rating, comment } = await req.json();

    if (!reviewedId || !gameId || rating === undefined) {
      return NextResponse.json({ success: false, message: "Missing required fields" }, { status: 400 });
    }

    const reviewerId = session.user.id as string;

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

    const review = await prisma.review.create({
      data: {
        reviewerId,
        reviewedId,
        gameId,
        rating,
        comment,
      },
    });

    // Update the reviewed user's average rating
    const allReviews = await prisma.review.findMany({
      where: { reviewedId },
      select: { rating: true },
    });

    const totalRating = allReviews.reduce((acc: number, curr: any) => acc + curr.rating, 0) / allReviews.length;

    await prisma.user.update({
      where: { id: reviewedId },
      data: {
        totalRating,
      },
    });

    // Trigger notification
    await pusherServer.trigger(`user-${reviewedId}`, "new-notification", {
      type: "REVIEW",
      message: `${session.user.username} left a ${rating}-star review for you!`,
      data: review,
    });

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

