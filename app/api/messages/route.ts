import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth-helper";

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { recipientId, content } = await request.json();
    if (!recipientId || typeof recipientId !== "string") {
      return NextResponse.json({ error: "recipientId is required" }, { status: 400 });
    }

    const trimmed = typeof content === "string" ? content.trim() : "";
    if (!trimmed) {
      return NextResponse.json({ error: "Message cannot be empty" }, { status: 400 });
    }

    if (recipientId === auth.user.id) {
      return NextResponse.json({ error: "Cannot message yourself" }, { status: 400 });
    }

    const followsRecipient = await prisma.follow.findUnique({
      where: {
        followerId_followedId: {
          followerId: auth.user.id,
          followedId: recipientId,
        },
      },
    });

    if (!followsRecipient) {
      return NextResponse.json({ error: "You can only message accounts you follow" }, { status: 403 });
    }

    const recipientFollowsUser = await prisma.follow.findUnique({
      where: {
        followerId_followedId: {
          followerId: recipientId,
          followedId: auth.user.id,
        },
      },
    });

    if (!recipientFollowsUser) {
      const lastMessage = await prisma.message.findFirst({
        where: {
          OR: [
            { senderId: auth.user.id, recipientId },
            { senderId: recipientId, recipientId: auth.user.id },
          ],
        },
        orderBy: { createdAt: "desc" },
      });

      if (lastMessage && lastMessage.senderId === auth.user.id) {
        return NextResponse.json({ error: "Wait for a reply before sending another message" }, { status: 403 });
      }
    }

    const message = await prisma.message.create({
      data: {
        senderId: auth.user.id,
        recipientId,
        content: trimmed,
      },
    });

    return NextResponse.json({ success: true, message });
  } catch (error) {
    console.error("Message send failed", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
