import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher-server";

// Accept or reject a friend request
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { requestId, action } = await req.json(); // action = "ACCEPTED" | "REJECTED"

    if (!requestId || !action) {
      return NextResponse.json({ success: false, message: "Missing required fields" }, { status: 400 });
    }

    const receiverId = session.user.id as string;

    const request = await prisma.friendRequest.findUnique({
      where: { id: requestId },
    });

    if (!request || request.receiverId !== receiverId) {
      return NextResponse.json({ success: false, message: "Request not found" }, { status: 404 });
    }

    let updated;
    if (action === "REJECTED") {
      updated = await prisma.friendRequest.delete({
        where: { id: requestId },
      });
    } else {
      updated = await prisma.friendRequest.update({
        where: { id: requestId },
        data: { status: action },
      });
    }

    // Notify sender based on action
    if (action === "ACCEPTED") {
      await pusherServer.trigger(`user-${request.senderId}`, "new-notification", {
        type: "FRIEND_ACCEPTED",
        message: `${session.user.username} accepted your friend request!`,
      });
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("Action friend request error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
