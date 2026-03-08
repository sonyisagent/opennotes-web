import { FaHeart, FaComment, FaBookmark, FaShare } from "react-icons/fa";

interface PostCardProps {
  username: string;
  avatarUrl: string;
  location?: string;
  imageUrl: string;
  caption: string;
  likes: number;
  comments: number;
  timeAgo: string;
  category: string;
}

export default function PostCard({
  username,
  avatarUrl,
  location,
  imageUrl,
  caption,
  likes,
  comments,
  timeAgo,
  category,
}: PostCardProps) {
  return (
    <div className="border rounded-xl bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center p-4">
        <img
          src={avatarUrl}
          alt={username}
          className="h-10 w-10 rounded-full border"
        />
        <div className="ml-3 flex-1">
          <div className="font-semibold">{username}</div>
          {location && <div className="text-sm text-gray-600">{location}</div>}
        </div>
        <span className="text-sm text-gray-500">{timeAgo}</span>
      </div>

      {/* Image */}
      <div className="aspect-square bg-gray-200 relative">
        <img
          src={imageUrl}
          alt={caption}
          className="object-cover w-full h-full"
        />
      </div>

      {/* Actions */}
      <div className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex space-x-4">
            <button className="text-gray-700 hover:text-red-500">
              <FaHeart className="h-6 w-6" />
            </button>
            <button className="text-gray-700 hover:text-blue-500">
              <FaComment className="h-6 w-6" />
            </button>
            <button className="text-gray-700 hover:text-green-500">
              <FaShare className="h-6 w-6" />
            </button>
          </div>
          <button className="text-gray-700 hover:text-yellow-500">
            <FaBookmark className="h-6 w-6" />
          </button>
        </div>

        {/* Likes */}
        <div className="mt-2 font-semibold">{likes.toLocaleString()} likes</div>

        {/* Caption */}
        <div className="mt-2">
          <span className="font-semibold">{username}</span> {caption}
        </div>

        {/* Category */}
        <div className="mt-3">
          <span className="inline-block bg-indigo-100 text-indigo-800 text-xs font-medium px-3 py-1 rounded-full">
            #{category}
          </span>
        </div>

        {/* Comments preview */}
        <div className="mt-4 text-gray-600 text-sm">
          View all {comments} comments
        </div>
      </div>
    </div>
  );
}