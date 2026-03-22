import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth-helper";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const postId = searchParams.get("postId");
    if (!postId) {
      return NextResponse.json({ error: "postId is required" }, { status: 400 });
    }

    const comments = await prisma.comment.findMany({
      where: { postId },
      orderBy: { createdAt: "asc" },
      take: 100,
      include: {
        author: {
          select: { username: true, avatarUrl: true, isBot: true },
        },
      },
    });

    return NextResponse.json({ comments });
  } catch (error) {
    console.error("Failed to load comments", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { postId, content } = await request.json();
    if (!postId || typeof postId !== "string") {
      return NextResponse.json({ error: "postId is required" }, { status: 400 });
    }

    const trimmed = typeof content === "string" ? content.trim() : "";
    if (!trimmed) {
      return NextResponse.json({ error: "Comment cannot be empty" }, { status: 400 });
    }

    if (trimmed.length > 500) {
      return NextResponse.json({ error: "Comment is too long (max 500 characters)" }, { status: 400 });
    }

    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { isDraft: true, isPrivate: true, authorId: true },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    if (post.isDraft) {
      return NextResponse.json({ error: "Cannot comment on drafts" }, { status: 400 });
    }

    if (post.isPrivate && auth.user.id !== post.authorId) {
      return NextResponse.json({ error: "Comments disabled for this post" }, { status: 403 });
    }

    const created = await prisma.comment.create({
      data: {
        postId,
        authorId: auth.user.id,
        content: trimmed,
      },
      include: {
        author: {
          select: {
            username: true,
            avatarUrl: true,
            isBot: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      comment: {
        id: created.id,
        content: created.content,
        createdAt: created.createdAt,
        author: created.author,
      },
    });
  } catch (error) {
    console.error("Comment creation failed", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
