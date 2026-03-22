'use client';

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { CommentComposer } from "@/components/CommentComposer";
import { ShareModal } from "@/components/ShareModal";
import type { PostComment } from "@/types/post";

interface PostDetailOverlayProps {
  post: {
    id: string;
    caption: string;
    createdAt: string;
    locationText: string | null;
    author: {
      username: string;
      avatarUrl: string | null;
      isBot: boolean;
    };
    images: { id: string; imageUrl: string }[];
    hashtags: string[];
    counts: {
      likes: number;
      comments: number;
    };
    comments: PostComment[];
    viewerHasLiked: boolean;
  };
  viewerId?: string | null;
}

export function PostDetailOverlay({ post, viewerId }: PostDetailOverlayProps) {
  const router = useRouter();
  const [activeImage, setActiveImage] = useState(0);
  const [likeCount, setLikeCount] = useState(post.counts.likes);
  const [hasLiked, setHasLiked] = useState(post.viewerHasLiked);
  const [likeMessage, setLikeMessage] = useState<string | null>(null);
  const [isLiking, setIsLiking] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [comments, setComments] = useState<PostComment[]>(post.comments);

  const createdAt = useMemo(() => new Date(post.createdAt), [post.createdAt]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setShareUrl(`${window.location.origin}/posts/${post.id}`);
    }
  }, [post.id]);

  const flashMessage = (setter: (val: string | null) => void, message: string) => {
    setter(message);
    window.setTimeout(() => setter(null), 3000);
  };

  const handleLikeToggle = () => {
    if (!viewerId) {
      flashMessage(setLikeMessage, "Log in to like posts");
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
        flashMessage(setLikeMessage, data.liked ? "Liked" : "Like removed");
      })
      .catch((err) => {
        console.error("Like toggle failed", err);
        flashMessage(setLikeMessage, err?.message || "Unable to update like");
      })
      .finally(() => setIsLiking(false));
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/posts/${post.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: post.caption, url });
        flashMessage(setShareMessage, "Shared");
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        flashMessage(setShareMessage, "Link copied to clipboard");
      } else {
        flashMessage(setShareMessage, `Share this link: ${url}`);
      }
    } catch (err) {
      console.error("Share failed", err);
      flashMessage(setShareMessage, `Share this link: ${url}`);
    }
  };

  const handleCommentAdded = (comment: PostComment) => {
    setComments((prev) => [...prev, comment]);
  };

  const closeOverlay = () => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/feed");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          closeOverlay();
        }
      }}
    >
      <div className="absolute top-4 left-4 flex gap-3">
        <Link
          href="/feed"
          className="px-4 py-2 rounded-full bg-white/80 text-sm font-semibold shadow cursor-pointer"
        >
          ← Feed
        </Link>
      </div>
      <button
        className="absolute top-4 right-4 text-white text-2xl cursor-pointer"
        aria-label="Close"
        onClick={closeOverlay}
      >
        ×
      </button>
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-6xl h-full lg:h-[80vh] flex flex-col lg:flex-row overflow-hidden"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="relative flex-1 bg-black">
          {post.images.length > 1 && (
            <div className="absolute inset-x-0 top-4 flex justify-center gap-2 z-10">
              {post.images.map((image, index) => (
                <button
                  key={image.id}
                  className={`h-2 w-2 rounded-full cursor-pointer ${index === activeImage ? "bg-white" : "bg-white/50"}`}
                  onClick={() => setActiveImage(index)}
                  aria-label={`Show image ${index + 1}`}
                />
              ))}
            </div>
          )}
          <img
            src={post.images[activeImage]?.imageUrl}
            alt={post.caption}
            className="h-full w-full object-contain"
          />
        </div>
        <div className="flex-1 flex flex-col p-6 overflow-y-auto">
          <div className="flex items-center gap-3">
            <img
              src={
                post.author.avatarUrl ||
                `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.author.username}`
              }
              alt={post.author.username}
              className="h-12 w-12 rounded-full border"
            />
            <div>
              <p className="font-semibold">{post.author.username}</p>
              <p className="text-sm text-gray-500">
                {post.locationText || "Unknown location"} · {formatDistanceToNow(createdAt, { addSuffix: true })}
              </p>
            </div>
            <div className="ml-auto flex gap-2">
              <button
                className={`px-4 py-2 rounded-full border cursor-pointer ${hasLiked ? "border-red-500 text-red-500" : "border-gray-300"}`}
                onClick={handleLikeToggle}
                disabled={isLiking}
              >
                {hasLiked ? "❤️ Liked" : "🤍 Like"}
              </button>
              <button
                className="px-4 py-2 rounded-full border border-gray-300 cursor-pointer"
                onClick={() => setShareModalOpen(true)}
              >
                Share ↗️
              </button>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <p>{post.caption}</p>
            {post.hashtags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {post.hashtags.map((tag) => (
                  <span key={tag} className="text-xs bg-gray-100 px-3 py-1 rounded-full">#{tag}</span>
                ))}
              </div>
            )}
          </div>

          {likeMessage && <p className="mt-4 text-sm text-gray-500">{likeMessage}</p>}

          <div className="mt-6 flex-1 flex flex-col gap-4">
            <div className="flex items-center justify-between text-sm text-gray-500">
              <span>{likeCount.toLocaleString()} likes</span>
              <span>{comments.length.toLocaleString()} comments</span>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto pr-2">
              {comments.length === 0 && <p className="text-gray-500">No comments yet.</p>}
              {comments.map((comment) => (
                <div key={comment.id} className="flex items-start gap-3">
                  <img
                    src={
                      comment.author.avatarUrl ||
                      `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.author.username}`
                    }
                    alt={comment.author.username}
                    className="h-8 w-8 rounded-full border"
                  />
                  <div>
                    <p>
                      <span className="font-semibold mr-2">{comment.author.username}</span>
                      {comment.content}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <CommentComposer
              postId={post.id}
              disabled={!viewerId}
              onCommentPosted={handleCommentAdded}
              className="space-y-2"
            />
          </div>

          <div className="mt-4 text-sm text-gray-500 flex items-center gap-2">
            <Link href="/feed" className="underline">
              Go to feed
            </Link>
            <span>·</span>
            <button type="button" className="underline" onClick={() => router.push(`/profile`)}>
              View profile
            </button>
          </div>
        </div>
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
