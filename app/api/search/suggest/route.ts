import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const CATEGORY_OPTIONS = ["beach", "city", "food", "hiking", "mountain", "culture", "other"];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawQuery = searchParams.get("q")?.trim();

  if (!rawQuery || rawQuery.length < 2) {
    return NextResponse.json({ users: [], hashtags: [], posts: [] });
  }

  const term = rawQuery.toLowerCase();
  const categoryMatch = CATEGORY_OPTIONS.includes(term) ? term : null;

  const hashtagTerm = term.replace(/^#/, "");

  const postFilters: any[] = [
    { caption: { contains: term, mode: "insensitive" } },
    {
      hashtags: {
        some: { hashtag: { tag: { contains: hashtagTerm, mode: "insensitive" } } },
      },
    },
    { author: { username: { contains: term, mode: "insensitive" } } },
  ];
  if (categoryMatch) {
    postFilters.push({ category: categoryMatch });
  }

  const [users, hashtags, posts] = await Promise.all([
    prisma.user.findMany({
      where: {
        OR: [
          { username: { contains: term, mode: "insensitive" } },
          { location: { contains: term, mode: "insensitive" } },
          { bio: { contains: term, mode: "insensitive" } },
        ],
        isBot: false,
      },
      select: {
        id: true,
        username: true,
        avatarUrl: true,
        location: true,
      },
      take: 5,
    }),
    prisma.hashtag.findMany({
      where: { tag: { contains: hashtagTerm, mode: "insensitive" } },
      select: {
        id: true,
        tag: true,
        _count: { select: { posts: true } },
      },
      orderBy: { tag: "asc" },
      take: 5,
    }),
    prisma.post.findMany({
      where: {
        isDraft: false,
        isPrivate: false,
        OR: postFilters,
      },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        caption: true,
        author: { select: { username: true } },
        images: {
          orderBy: { orderIndex: "asc" },
          take: 1,
          select: { imageUrl: true },
        },
      },
    }),
  ]);

  return NextResponse.json({ users, hashtags, posts });
}
