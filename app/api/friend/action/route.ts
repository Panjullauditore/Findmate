import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher-server";
import { friendActionSchema, getFirstZodError } from "@/lib/validation";

// Accept or reject a friend request
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();

    // C-5: Validate action enum with Zod
    const parsed = friendActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: getFirstZodError(parsed.error) },
        { status: 400 }
      );
    }

    const { requestId, action } = parsed.data;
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
      try {
        await pusherServer.trigger(`user-${request.senderId}`, "new-notification", {
          type: "FRIEND_ACCEPTED",
          message: `${session.user.username} accepted your friend request!`,
        });
      } catch (err) {
        console.error("Failed to send friend accepted notification:", err);
      }
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("Action friend request error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
