'use client';

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FaSearch, FaHashtag, FaMapMarkerAlt } from "react-icons/fa";

interface SuggestionResponse {
  users: Array<{ id: string; username: string; avatarUrl: string | null; location: string | null }>;
  hashtags: Array<{ id: string; tag: string; _count: { posts: number } }>;
  posts: Array<{ id: string; caption: string; author: { username: string }; images: Array<{ imageUrl: string }> }>;
}

type SuggestionItem =
  | { type: "user"; id: string; username: string; avatarUrl: string | null; location: string | null }
  | { type: "hashtag"; id: string; tag: string; usageCount: number }
  | { type: "post"; id: string; caption: string; imageUrl: string | null; authorUsername: string };

interface SearchBarProps {
  placeholder?: string;
  inputClassName?: string;
}

const emptyResponse: SuggestionResponse = { users: [], hashtags: [], posts: [] };

export function SearchBar({ placeholder = "Search...", inputClassName = "" }: SearchBarProps) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SuggestionResponse>(emptyResponse);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [loading, setLoading] = useState(false);

  const flattened = useMemo<SuggestionItem[]>(() => {
    const items: SuggestionItem[] = [];
    results.users.forEach((user) =>
      items.push({ type: "user", id: user.id, username: user.username, avatarUrl: user.avatarUrl, location: user.location })
    );
    results.hashtags.forEach((hashtag) =>
      items.push({ type: "hashtag", id: hashtag.id, tag: hashtag.tag, usageCount: hashtag._count.posts })
    );
    results.posts.forEach((post) =>
      items.push({
        type: "post",
        id: post.id,
        caption: post.caption,
        imageUrl: post.images[0]?.imageUrl ?? null,
        authorUsername: post.author.username,
      })
    );
    return items;
  }, [results]);

  useEffect(() => {
    setActiveIndex(-1);
  }, [flattened]);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults(emptyResponse);
      setOpen(false);
      return;
    }

    setLoading(true);
    setOpen(true);
    const controller = new AbortController();
    const handle = setTimeout(async () => {
      try {
        const response = await fetch(`/api/search/suggest?q=${encodeURIComponent(query)}`, { signal: controller.signal });
        if (!response.ok) throw new Error("Failed to fetch suggestions");
        const data = (await response.json()) as SuggestionResponse;
        setResults(data);
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          console.error("Suggestion fetch failed", error);
        }
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => {
      clearTimeout(handle);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    setOpen(false);
  };

  const handleNavigate = (item: SuggestionItem) => {
    setOpen(false);
    setQuery("");
    if (item.type === "user") {
      router.push(`/users/${item.username}`);
    } else if (item.type === "post") {
      router.push(`/posts/${item.id}`);
    } else {
      router.push(`/search?q=%23${item.tag}`);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (flattened.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((prev) => {
        if (prev === -1 || prev === flattened.length - 1) {
          return 0;
        }
        return prev + 1;
      });
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((prev) => {
        if (prev === -1 || prev === 0) {
          return flattened.length - 1;
        }
        return prev - 1;
      });
    } else if (event.key === "Enter") {
      if (activeIndex >= 0 && flattened[activeIndex]) {
        event.preventDefault();
        handleNavigate(flattened[activeIndex]);
      }
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  };

  const renderUser = (item: SuggestionItem, index: number) => {
    if (item.type !== "user") return null;
    const avatar =
      item.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(item.username)}`;
    return (
      <button
        type="button"
        key={`user-${item.id}`}
        className={`flex items-center gap-3 w-full px-3 py-2 hover:bg-gray-100 ${index === activeIndex ? "bg-gray-100" : ""}`}
        onMouseEnter={() => setActiveIndex(index)}
        onMouseDown={(event) => {
          event.preventDefault();
          handleNavigate(item);
        }}
      >
        <img src={avatar} alt={item.username} className="h-8 w-8 rounded-full border" />
        <div className="flex flex-col text-left">
          <span className="font-semibold text-sm">{item.username}</span>
          {item.location && (
            <span className="text-xs text-gray-500 flex items-center gap-1">
              <FaMapMarkerAlt className="h-3 w-3" /> {item.location}
            </span>
          )}
        </div>
      </button>
    );
  };

  const renderHashtag = (item: SuggestionItem, index: number) => {
    if (item.type !== "hashtag") return null;
    return (
      <button
        type="button"
        key={`hashtag-${item.id}`}
        className={`flex items-center gap-3 w-full px-3 py-2 hover:bg-gray-100 ${index === activeIndex ? "bg-gray-100" : ""}`}
        onMouseEnter={() => setActiveIndex(index)}
        onMouseDown={(event) => {
          event.preventDefault();
          handleNavigate(item);
        }}
      >
        <div className="h-8 w-8 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center">
          <FaHashtag />
        </div>
        <div className="flex flex-col text-left">
          <span className="font-semibold text-sm">#{item.tag}</span>
          <span className="text-xs text-gray-500">{item.usageCount} posts</span>
        </div>
      </button>
    );
  };

  const renderPost = (item: SuggestionItem, index: number) => {
    if (item.type !== "post") return null;
    return (
      <button
        type="button"
        key={`post-${item.id}`}
        className={`flex items-center gap-3 w-full px-3 py-2 hover:bg-gray-100 ${index === activeIndex ? "bg-gray-100" : ""}`}
        onMouseEnter={() => setActiveIndex(index)}
        onMouseDown={(event) => {
          event.preventDefault();
          handleNavigate(item);
        }}
      >
        {item.imageUrl ? (
          <img src={item.imageUrl} alt={item.caption} className="h-8 w-8 rounded-md object-cover" />
        ) : (
          <div className="h-8 w-8 rounded-md bg-gray-200" />
        )}
        <div className="flex flex-col text-left">
          <span className="text-sm font-semibold line-clamp-1">{item.caption || "Untitled post"}</span>
          <span className="text-xs text-gray-500">by {item.authorUsername}</span>
        </div>
      </button>
    );
  };

  const groupedElements = useMemo(() => {
    const elements: JSX.Element[] = [];
    const userOffset = 0;
    const hashtagOffset = results.users.length;
    const postOffset = results.users.length + results.hashtags.length;

    if (results.users.length > 0) {
      elements.push(
        <p key="users-heading" className="text-xs px-3 pt-2 pb-1 uppercase text-gray-500">
          People
        </p>
      );
      results.users.forEach((_, index) => {
        const item = flattened[userOffset + index];
        elements.push(renderUser(item, userOffset + index)!);
      });
    }

    if (results.hashtags.length > 0) {
      elements.push(
        <p key="hashtags-heading" className="text-xs px-3 pt-2 pb-1 uppercase text-gray-500">
          Hashtags
        </p>
      );
      results.hashtags.forEach((_, index) => {
        const item = flattened[hashtagOffset + index];
        elements.push(renderHashtag(item, hashtagOffset + index)!);
      });
    }

    if (results.posts.length > 0) {
      elements.push(
        <p key="posts-heading" className="text-xs px-3 pt-2 pb-1 uppercase text-gray-500">
          Posts
        </p>
      );
      results.posts.forEach((_, index) => {
        const item = flattened[postOffset + index];
        elements.push(renderPost(item, postOffset + index)!);
      });
    }

    if (elements.length === 0 && !loading) {
      elements.push(
        <div key="empty" className="px-3 py-4 text-sm text-gray-500">
          Start typing to see suggestions
        </div>
      );
    }

    return elements;
  }, [flattened, results, loading, activeIndex]);

  return (
    <div className={`relative ${inputClassName}`} ref={containerRef}>
      <form onSubmit={handleSubmit} className="w-full">
        <div className="relative">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onFocus={() => {
              if (query.trim().length >= 2) setOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-full focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            aria-autocomplete="list"
            aria-expanded={open}
          />
        </div>
      </form>
      {open && (flattened.length > 0 || loading) && (
        <div className="absolute left-0 right-0 mt-2 bg-white border rounded-2xl shadow-xl z-50 max-h-96 overflow-y-auto">
          {loading && (
            <div className="px-3 py-2 text-xs text-gray-400">Searching…</div>
          )}
          {groupedElements}
        </div>
      )}
    </div>
  );
}
