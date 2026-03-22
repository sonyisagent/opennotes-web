import { getServerSession } from "next-auth";
import PostCard from "./PostCard";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

export default async function Feed() {
  const session = await getServerSession(authOptions);
  const viewerId = session?.user?.id ?? null;

  const posts = await prisma.post.findMany({
    where: {
      isDraft: false,
    },
    orderBy: { createdAt: "desc" },
    take: 20,
    include: {
      author: {
        select: {
          username: true,
          avatarUrl: true,
          isBot: true,
        },
      },
      images: {
        orderBy: { orderIndex: "asc" },
        select: { id: true, imageUrl: true },
      },
      hashtags: {
        select: {
          hashtag: {
            select: { tag: true },
          },
        },
      },
      comments: {
        orderBy: { createdAt: "desc" },
        take: 1,
        include: {
          author: {
            select: { username: true, avatarUrl: true, isBot: true },
          },
        },
      },
      _count: {
        select: { likes: true, comments: true },
      },
      ...(viewerId
        ? {
            likes: {
              where: { userId: viewerId },
              select: { userId: true },
            },
          }
        : {}),
    },
  });

  if (posts.length === 0) {
    return (
      <div className="border rounded-xl bg-white shadow-sm p-8 text-center text-gray-600">
        <h3 className="text-xl font-semibold">No posts yet</h3>
        <p className="mt-2">Be the first to share a travel story.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="space-y-8">
        {posts.map((post) => (
          <PostCard
            key={post.id}
            viewerId={viewerId}
            post={{
              id: post.id,
              caption: post.caption,
              createdAt: post.createdAt,
              locationText: post.locationText,
              category: post.category,
              hashtags: post.hashtags.map((h) => h.hashtag.tag),
              isPrivate: post.isPrivate,
              author: post.author,
              images: post.images,
              counts: post._count,
              latestComment: post.comments[0] ?? null,
              viewerHasLiked: viewerId ? (post as any).likes?.length > 0 : false,
            }}
          />
        ))}
      </div>
    </div>
  );
}
