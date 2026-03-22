import Link from "next/link";

export type GridPost = {
  id: string;
  caption: string;
  category: string | null;
  createdAt: Date;
  images: { imageUrl: string }[];
  _count?: {
    likes: number;
    comments: number;
  };
};

interface PostGridProps {
  posts: GridPost[];
}

export default function PostGrid({ posts }: PostGridProps) {
  if (posts.length === 0) {
    return (
      <div className="text-center py-12">
        <h3 className="text-xl font-semibold text-gray-700">No posts yet</h3>
        <p className="text-gray-500 mt-2">Share your first travel experience!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mt-8">
      {posts.map((post) => {
        const preview = post.images?.[0]?.imageUrl;
        const likeCount = post._count?.likes ?? 0;
        const commentCount = post._count?.comments ?? 0;
        return (
          <Link
            key={post.id}
            href={`/posts/${post.id}`}
            className="border rounded-xl overflow-hidden hover:shadow-lg transition cursor-pointer"
          >
            <div className="aspect-square bg-gray-200 relative">
              {preview ? (
                <img src={preview} alt={post.caption} className="object-cover w-full h-full block" loading="lazy" />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-gray-400">
                  No image
                </div>
              )}
              <div className="absolute bottom-4 right-4 flex space-x-4 text-white font-semibold drop-shadow">
                <span>❤️ {likeCount}</span>
                <span>💬 {commentCount}</span>
              </div>
            </div>
            <div className="p-4">
              <p className="text-gray-800 line-clamp-2">{post.caption}</p>
              <div className="flex items-center justify-between mt-3 text-sm text-gray-500">
                <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                <span className="text-indigo-600 font-medium">{post.category || "travel"}</span>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
