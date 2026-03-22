"use client";

import { useState } from "react";
import { FaTh, FaHeart, FaUserTag } from "react-icons/fa";
import PostGrid, { GridPost } from "@/components/PostGrid";

interface ProfileTabsProps {
  posts: GridPost[];
  likedPosts: GridPost[];
}

export default function ProfileTabs({ posts, likedPosts }: ProfileTabsProps) {
  const [active, setActive] = useState("posts");

  const tabs = [
    { id: "posts", label: "Posts", icon: <FaTh /> },
    { id: "liked", label: "Liked", icon: <FaHeart /> },
    { id: "tagged", label: "Tagged", icon: <FaUserTag /> },
  ];

  const contentMap: Record<string, GridPost[]> = {
    posts,
    liked: likedPosts,
    tagged: [],
  };

  const activePosts = contentMap[active] ?? [];

  return (
    <div className="border-b">
      <div className="flex space-x-8">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActive(tab.id)}
            className={`flex items-center py-4 px-1 border-b-2 font-medium text-lg ${
              active === tab.id
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            <span className="mr-2">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>
      <div className="pt-6">
        <PostGrid posts={activePosts} />
      </div>
    </div>
  );
}
