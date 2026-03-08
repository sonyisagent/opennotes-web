import { Post } from "@prisma/client";
import { FaHeart, FaComment } from "react-icons/fa";

interface PostGridProps {
  posts: Post[];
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
      {posts.map((post) => (
        <div
          key={post.id}
          className="border rounded-xl overflow-hidden hover:shadow-lg transition"
        >
          <div className="aspect-square bg-gray-200 relative">
            {/* In a real app, you'd show the first image */}
            <div className="absolute inset-0 flex items-center justify-center text-gray-400">
              Image placeholder
            </div>
            <div className="absolute bottom-4 right-4 flex space-x-4 text-white">
              <span className="flex items-center">
                <FaHeart className="mr-1" /> 0
              </span>
              <span className="flex items-center">
                <FaComment className="mr-1" /> 0
              </span>
            </div>
          </div>
          <div className="p-4">
            <p className="text-gray-800 line-clamp-2">{post.caption}</p>
            <div className="flex items-center justify-between mt-3">
              <span className="text-sm text-gray-500">
                {new Date(post.createdAt).toLocaleDateString()}
              </span>
              <span className="text-sm text-indigo-600 font-medium">
                {post.category}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}