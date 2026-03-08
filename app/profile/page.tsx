import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ProfileHeader from "@/components/ProfileHeader";
import ProfileTabs from "@/components/ProfileTabs";
import PostGrid from "@/components/PostGrid";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      posts: {
        include: {
          images: true,
          likes: true,
          comments: true,
        },
        orderBy: { createdAt: "desc" },
      },
      followers: true,
      following: true,
    },
  });

  if (!user) {
    redirect("/login");
  }

  const postCount = user.posts.length;
  const followerCount = user.followers.length;
  const followingCount = user.following.length;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <ProfileHeader
        user={user}
        postCount={postCount}
        followerCount={followerCount}
        followingCount={followingCount}
      />
      <ProfileTabs />
      <PostGrid posts={user.posts} />
    </div>
  );
}