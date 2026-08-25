import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher-server";
import { rateLimit } from "@/lib/rate-limit";

// Send a friend request
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    // Rate limit: 20 friend requests per user per 5 minutes
    const { success: allowed } = rateLimit(`friend:${session.user.id}`, 20, 60_000 * 5);
    if (!allowed) {
      return NextResponse.json(
        { success: false, message: "Too many requests. Please slow down." },
        { status: 429 }
      );
    }

    const { receiverId } = await req.json();
    if (!receiverId || typeof receiverId !== "string") {
      return NextResponse.json({ success: false, message: "receiverId is required" }, { status: 400 });
    }

    const senderId = session.user.id as string;

    // H-8: Prevent self-friend-request
    if (senderId === receiverId) {
      return NextResponse.json(
        { success: false, message: "You cannot send a friend request to yourself" },
        { status: 400 }
      );
    }

    // Check existing
    const existing = await prisma.friendRequest.findFirst({
      where: {
        OR: [
          { senderId, receiverId },
          { senderId: receiverId, receiverId: senderId },
        ],
      },
    });

    if (existing) {
      return NextResponse.json({ success: false, message: "Friend request already exists" }, { status: 409 });
    }

    const friendReq = await prisma.friendRequest.create({
      data: { senderId, receiverId, status: "PENDING" },
      include: { sender: { select: { id: true, username: true, image: true } } },
    });

    // Trigger pusher notification
    await pusherServer.trigger(`user-${receiverId}`, "new-notification", {
      type: "FRIEND_REQUEST",
      message: `${session.user.username} sent you a friend request!`,
      data: friendReq,
    });

    return NextResponse.json({ success: true, data: friendReq });
  } catch (error) {
    console.error("Friend request error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}

// Remove a friend relationship
export async function DELETE(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const friendId = searchParams.get("friendId");

    if (!friendId) {
      return NextResponse.json({ success: false, message: "friendId is required" }, { status: 400 });
    }

    const userId = session.user.id as string;

    // Delete any FriendRequest relation between userId and friendId (ACCEPTED or pending)
    await prisma.friendRequest.deleteMany({
      where: {
        OR: [
          { senderId: userId, receiverId: friendId },
          { senderId: friendId, receiverId: userId },
        ],
      },
    });

    // Notify the other user that friendship was ended
    await pusherServer.trigger(`user-${friendId}`, "new-notification", {
      type: "FRIEND_REMOVED",
      message: `${session.user.username} removed you from their friends list.`,
      data: { removerId: userId },
    });

    return NextResponse.json({ success: true, message: "Friend removed successfully" });
  } catch (error) {
    console.error("Remove friend error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}

