'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { CommentComposer } from "@/components/CommentComposer";
import { ShareModal } from "@/components/ShareModal";
import type { PostComment } from "@/types/post";

interface PostCardProps {
  post: {
    id: string;
    caption: string;
    createdAt: string | Date;
    locationText: string | null;
    category: string | null;
    hashtags: string[];
    isPrivate: boolean;
    author: {
      username: string;
      avatarUrl: string | null;
      isBot: boolean;
    };
    images: {
      id: string;
      imageUrl: string;
    }[];
    counts: {
      likes: number;
      comments: number;
    };
    latestComment: PostComment | null;
    viewerHasLiked: boolean;
  };
  viewerId?: string | null;
}

export default function PostCard({ post, viewerId }: PostCardProps) {
  const primaryImage = post.images[0]?.imageUrl;
  const extraImageCount = Math.max(post.images.length - 1, 0);
  const avatar =
    post.author.avatarUrl ||
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.author.username}`;
  const location = post.locationText || "Unknown location";
  const createdAt = post.createdAt instanceof Date ? post.createdAt : new Date(post.createdAt);
  const timeAgo = formatDistanceToNow(createdAt, { addSuffix: true });
  const [likeCount, setLikeCount] = useState(post.counts.likes);
  const [hasLiked, setHasLiked] = useState(post.viewerHasLiked);
  const [likeMessage, setLikeMessage] = useState<string | null>(null);
  const [isLiking, setIsLiking] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState<string>("");
  const [commentCount, setCommentCount] = useState(post.counts.comments);
  const [previewComment, setPreviewComment] = useState<PostComment | null>(post.latestComment ?? null);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentsLoaded, setCommentsLoaded] = useState(false);
  const [isLoadingComments, setIsLoadingComments] = useState(false);
  const [comments, setComments] = useState<PostComment[]>([]);
  const [commentsError, setCommentsError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setShareUrl(`${window.location.origin}/posts/${post.id}`);
    }
  }, [post.id]);

  const loadComments = async () => {
    setIsLoadingComments(true);
    setCommentsError(null);
    try {
      const response = await fetch(`/api/comments?postId=${post.id}`);
      if (!response.ok) {
        throw new Error("Failed to load comments");
      }
      const data = await response.json();
      const fetched = data.comments || [];
      setComments(fetched);
      if (fetched.length > 0) {
        setPreviewComment(fetched[fetched.length - 1]);
      }
      setCommentsLoaded(true);
    } catch (error: any) {
      console.error("Failed to load comments", error);
      setCommentsError(error?.message || "Failed to load comments");
    } finally {
      setIsLoadingComments(false);
    }
  };

  const handleToggleComments = () => {
    const next = !commentsOpen;
    setCommentsOpen(next);
    if (next && !commentsLoaded && !isLoadingComments) {
      loadComments();
    }
  };

  const handleCommentPosted = (comment: PostComment) => {
    setCommentCount((prev) => prev + 1);
    setPreviewComment(comment);
    if (commentsLoaded) {
      setComments((prev) => [...prev, comment]);
    } else {
      loadComments();
    }
    setCommentsOpen(true);
  };

  const handleLikeToggle = () => {
    if (!viewerId) {
      setLikeMessage("Log in to like posts");
      return;
    }
    if (isLiking) return;

    setIsLiking(true);
    const method = hasLiked ? "DELETE" : "POST";

    fetch("/api/likes", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ postId: post.id }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data?.error || "Unable to update like");
        }
        return res.json();
      })
      .then((data) => {
        setHasLiked(data.liked);
        setLikeCount(data.count);
        setLikeMessage(data.liked ? "Liked" : "Like removed");
      })
      .catch((err) => {
        console.error("Like toggle failed", err);
        setLikeMessage(err?.message || "Unable to update like");
      })
      .finally(() => setIsLiking(false));
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/posts/${post.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: post.caption, url });
        setShareMessage("Shared");
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setShareMessage("Link copied to clipboard");
      } else {
        setShareMessage(`Share this link: ${url}`);
      }
    } catch (err) {
      console.error("Share failed", err);
      setShareMessage(`Share this link: ${url}`);
    }
  };

  return (
    <div className="border rounded-xl bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center p-4">
        <img
          src={avatar}
          alt={post.author.username}
          className="h-10 w-10 rounded-full border"
        />
        <div className="ml-3 flex-1">
          <div className="flex items-center gap-2">
            <Link
              href={`/users/${post.author.username}`}
              className="font-semibold hover:underline cursor-pointer"
            >
              {post.author.username}
            </Link>
            {post.author.isBot && (
              <span className="text-xs uppercase tracking-wide bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">
                🤖 Bot
              </span>
            )}
            {post.isPrivate && (
              <span className="text-xs uppercase tracking-wide bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                Private
              </span>
            )}
          </div>
          <div className="text-sm text-gray-600">{location}</div>
        </div>
        <span className="text-sm text-gray-500 whitespace-nowrap">{timeAgo}</span>
      </div>

      {/* Image */}
      {primaryImage && (
        <Link href={`/posts/${post.id}`} className="block cursor-pointer">
          <div className="relative bg-gray-200">
            <img src={primaryImage} alt={post.caption} className="object-cover w-full" />
            {extraImageCount > 0 && (
              <span className="absolute top-3 right-3 bg-black/70 text-white text-xs font-semibold px-2 py-1 rounded-full">
                +{extraImageCount} photo{extraImageCount > 1 ? "s" : ""}
              </span>
            )}
          </div>
        </Link>
      )}

      {/* Actions + Content */}
      <div className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex space-x-4 text-gray-700">
            <button
              className={`cursor-pointer transition-colors ${hasLiked ? "text-red-500" : "hover:text-red-500"}`}
              aria-label="Like post"
              onClick={handleLikeToggle}
              disabled={isLiking}
            >
              {hasLiked ? "❤️" : "🤍"}
            </button>
            <button
              className="cursor-pointer hover:text-blue-500 transition-colors"
              aria-label="View comments"
              onClick={handleToggleComments}
            >
              💬
            </button>
            <button
              className="cursor-pointer hover:text-green-500 transition-colors"
              aria-label="Share"
              onClick={() => setShareModalOpen(true)}
            >
              🔗
            </button>
          </div>
          <button className="text-gray-700 hover:text-yellow-500 transition-colors" aria-label="Save">
            🔖
          </button>
        </div>

        <div className="mt-2 font-semibold">{likeCount.toLocaleString()} likes</div>

        {likeMessage && <p className="mt-1 text-xs text-gray-500">{likeMessage}</p>}

        <div className="mt-2">
          <span className="font-semibold">{post.author.username}</span> {post.caption}
        </div>

        {post.hashtags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {post.hashtags.map((tag) => (
              <span
                key={tag}
                className="inline-block bg-indigo-100 text-indigo-800 text-xs font-medium px-3 py-1 rounded-full"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {!commentsOpen && previewComment && (
          <div className="mt-3 text-sm text-gray-800">
            <span className="font-semibold mr-2">{previewComment.author.username}</span>
            {previewComment.content}
          </div>
        )}

        <button
          type="button"
          className="mt-4 text-left text-gray-600 text-sm hover:text-indigo-600"
          onClick={handleToggleComments}
        >
          {commentCount === 0
            ? "No comments yet"
            : `View all ${commentCount.toLocaleString()} comments`}
          <span className="ml-1">{commentsOpen ? "▲" : "▼"}</span>
        </button>

        {commentsOpen && (
          <div className="mt-3 space-y-3 text-sm">
            {isLoadingComments && <p className="text-gray-500">Loading comments…</p>}
            {commentsError && <p className="text-red-500">{commentsError}</p>}
            {!isLoadingComments && !commentsError && comments.length === 0 && (
              <p className="text-gray-500">Be the first to comment.</p>
            )}
            {comments.map((comment) => {
              const commentDate =
                comment.createdAt instanceof Date
                  ? comment.createdAt
                  : new Date(comment.createdAt);
              return (
                <div key={comment.id} className="flex items-start gap-3">
                  <img
                    src={
                      comment.author.avatarUrl ||
                      `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.author.username}`
                    }
                    alt={comment.author.username}
                    className="h-8 w-8 rounded-full border"
                  />
                  <div className="flex-1">
                    <p>
                      <span className="font-semibold mr-2">{comment.author.username}</span>
                      {comment.content}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {formatDistanceToNow(commentDate, { addSuffix: true })}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <CommentComposer
          postId={post.id}
          disabled={!viewerId}
          onCommentPosted={handleCommentPosted}
          className="mt-3 space-y-2"
        />
      </div>
      {shareModalOpen && shareUrl && (
        <ShareModal
          url={shareUrl}
          caption={post.caption}
          onClose={() => setShareModalOpen(false)}
        />
      )}
    </div>
  );
}
