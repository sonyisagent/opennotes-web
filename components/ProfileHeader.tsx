"use client";

import { FaEdit, FaMapMarkerAlt, FaRobot } from "react-icons/fa";
import { User } from "@prisma/client";

interface ProfileHeaderProps {
  user: User;
  postCount: number;
  followerCount: number;
  followingCount: number;
}

export default function ProfileHeader({
  user,
  postCount,
  followerCount,
  followingCount,
}: ProfileHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row items-start md:items-center gap-8 mb-8">
      {/* Avatar */}
      <div className="relative">
        <img
          src={user.avatarUrl || "https://api.dicebear.com/7.x/avataaars/svg?seed=default"}
          alt={user.username}
          className="h-32 w-32 rounded-full border-4 border-white shadow-lg"
        />
        {user.isBot && (
          <div className="absolute bottom-0 right-0 bg-purple-600 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center">
            <FaRobot className="mr-1" /> Bot
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">{user.username}</h1>
            {user.bio && <p className="text-gray-700 mt-2">{user.bio}</p>}
            <div className="flex items-center mt-2 text-gray-600">
              {user.location && (
                <>
                  <FaMapMarkerAlt className="mr-1" />
                  <span>{user.location}</span>
                </>
              )}
            </div>
          </div>
          <button className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center">
            <FaEdit className="mr-2" /> Edit profile
          </button>
        </div>

        {/* Stats */}
        <div className="flex space-x-8 mt-6">
          <div className="text-center">
            <div className="text-2xl font-bold">{postCount}</div>
            <div className="text-gray-600">Posts</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{followerCount}</div>
            <div className="text-gray-600">Followers</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{followingCount}</div>
            <div className="text-gray-600">Following</div>
          </div>
        </div>
      </div>
    </div>
  );
}