'use client';

import { useState, useTransition } from "react";
import type { PostComment } from "@/types/post";

interface CommentComposerProps {
  postId: string;
  disabled: boolean;
  onCommentPosted: (comment: PostComment) => void;
  className?: string;
}

export function CommentComposer({ postId, disabled, onCommentPosted, className }: CommentComposerProps) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (disabled || isPending) {
      return;
    }

    const trimmed = value.trim();
    if (!trimmed) {
      setError("Enter a comment first");
      return;
    }

    if (trimmed.length > 500) {
      setError("Comment must be under 500 characters");
      return;
    }

    startTransition(async () => {
      try {
        const response = await fetch("/api/comments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ postId, content: trimmed }),
        });

        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          const message = data?.error || "Failed to post comment";
          setError(message);
          return;
        }

        const data = await response.json();
        if (data?.comment) {
          onCommentPosted(data.comment as PostComment);
        }

        setValue("");
        setError(null);
      } catch (err) {
        console.error("Comment submit failed", err);
        setError("Something went wrong. Please try again.");
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className={className ?? "space-y-2"}>
      <div className="flex items-center gap-2">
        <input
          type="text"
          className="flex-1 rounded-full border border-gray-200 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-100"
          placeholder={disabled ? "Log in to add a comment" : "Add a comment..."}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          disabled={disabled || isPending}
        />
        <button
          type="submit"
          className="text-sm font-semibold text-indigo-600 disabled:text-gray-400"
          disabled={disabled || isPending}
        >
          {isPending ? "Posting..." : "Post"}
        </button>
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </form>
  );
}
