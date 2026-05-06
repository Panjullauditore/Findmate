import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher-server";

// Send a friend request
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { receiverId } = await req.json();
    if (!receiverId) {
      return NextResponse.json({ success: false, message: "receiverId is required" }, { status: 400 });
    }

    const senderId = session.user.id as string;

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
