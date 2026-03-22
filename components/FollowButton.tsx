'use client';

import { useState, useTransition } from "react";

interface FollowButtonProps {
  userId: string;
  initialFollowing: boolean;
}

export function FollowButton({ userId, initialFollowing }: FollowButtonProps) {
  const [isFollowing, setIsFollowing] = useState(initialFollowing);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const toggleFollow = () => {
    startTransition(async () => {
      setError(null);
      try {
        const method = isFollowing ? "DELETE" : "POST";
        const response = await fetch("/api/follow", {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId }),
        });
        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          throw new Error(data?.error || "Unable to update follow");
        }
        setIsFollowing(!isFollowing);
      } catch (err: any) {
        console.error("Follow toggle failed", err);
        setError(err?.message || "Unable to update follow");
      }
    });
  };

  return (
    <div className="flex flex-col items-end min-w-[120px]">
      <button
        type="button"
        className={`text-sm px-3 py-1 rounded-lg flex items-center cursor-pointer border ${
          isFollowing
            ? "bg-white text-gray-700 border-gray-300"
            : "bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700"
        } ${isPending ? "opacity-60" : ""}`}
        onClick={toggleFollow}
        disabled={isPending}
      >
        {isFollowing ? "Following" : "🤝 Follow"}
      </button>
      {error && <span className="text-[11px] text-red-500 mt-1">{error}</span>}
    </div>
  );
}
