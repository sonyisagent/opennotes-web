import Link from "next/link";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { FollowButton } from "@/components/FollowButton";

function formatFollowers(count: number) {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}k`;
  return count.toString();
}

export default async function Suggestions() {
  const session = await getServerSession(authOptions);
  const viewerId = session?.user?.id ?? null;

  const existingFollowIds = viewerId
    ? await prisma.follow.findMany({ where: { followerId: viewerId }, select: { followedId: true } })
    : [];
  const excludedIds = viewerId
    ? [viewerId, ...existingFollowIds.map((f) => f.followedId)]
    : [];

  const users = await prisma.user.findMany({
    where: {
      isBot: false,
      ...(excludedIds.length > 0 ? { id: { notIn: excludedIds } } : {}),
    },
    orderBy: {
      followers: {
        _count: "desc",
      },
    },
    take: 5,
    select: {
      id: true,
      username: true,
      avatarUrl: true,
      _count: {
        select: { followers: true },
      },
      ...(viewerId
        ? {
            followers: {
              where: { followerId: viewerId },
              select: { followerId: true },
            },
          }
        : {}),
    },
  });

  return (
    <div className="bg-white border rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-bold text-gray-800">Suggestions For You</h2>
        <button className="text-sm text-indigo-600 hover:underline cursor-pointer">See all</button>
      </div>
      <div className="space-y-4">
        {users.map((user) => {
          const avatar =
            user.avatarUrl ||
            `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user.username)}`;
          const followerLabel = `${formatFollowers(user._count.followers)} followers`;
          const isFollowing = viewerId ? ((user as any).followers?.length ?? 0) > 0 : false;
          return (
            <div key={user.id} className="flex items-center justify-between">
              <div className="flex items-center">
                <img
                  src={avatar}
                  alt={user.username}
                  className="h-10 w-10 rounded-full border"
                />
                <div className="ml-3">
                  <Link
                    href={`/users/${user.username}`}
                    className="font-semibold text-sm hover:underline"
                  >
                    {user.username}
                  </Link>
                  <div className="text-xs text-gray-500">{followerLabel}</div>
                </div>
              </div>
              {viewerId ? (
                <FollowButton userId={user.id} initialFollowing={isFollowing} />
              ) : (
                <Link
                  href="/login"
                  className="text-xs text-indigo-600 hover:underline cursor-pointer"
                >
                  Log in to follow
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
