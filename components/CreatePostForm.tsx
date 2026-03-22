"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type CategoryOption =
  | "beach"
  | "city"
  | "food"
  | "hiking"
  | "mountain"
  | "culture"
  | "other";

const CATEGORIES: CategoryOption[] = [
  "beach",
  "city",
  "food",
  "hiking",
  "mountain",
  "culture",
  "other",
];

export default function CreatePostForm() {
  const router = useRouter();
  const [caption, setCaption] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState<CategoryOption | "">("");
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [isPrivate, setIsPrivate] = useState(false);
  const [isDraft, setIsDraft] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const newFiles = [...selectedFiles, ...files].slice(0, 5);
    setSelectedFiles(newFiles);
    setUploadProgress(new Array(newFiles.length).fill(0));
  };

  const removeFile = (index: number) => {
    const newFiles = selectedFiles.filter((_, i) => i !== index);
    setSelectedFiles(newFiles);
    setUploadProgress(new Array(newFiles.length).fill(0));
  };

  const uploadFile = async (file: File, index: number) => {
    const formData = new FormData();
    formData.append("file", file);

    const xhr = new XMLHttpRequest();
    return new Promise<string>((resolve, reject) => {
      xhr.upload.addEventListener("progress", (event) => {
        if (event.lengthComputable) {
          const percent = Math.round((event.loaded / event.total) * 100);
          setUploadProgress((prev) => {
            const copy = [...prev];
            copy[index] = percent;
            return copy;
          });
        }
      });

      xhr.addEventListener("load", () => {
        if (xhr.status === 200) {
          const result = JSON.parse(xhr.responseText);
          resolve(result.url as string);
        } else {
          reject(new Error(`Upload failed: ${xhr.statusText}`));
        }
      });

      xhr.addEventListener("error", () => reject(new Error("Network error")));
      xhr.open("POST", "/api/upload");
      xhr.send(formData);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!caption.trim()) {
      setError("Please add a caption.");
      return;
    }

    if (selectedFiles.length === 0) {
      setError("Please select at least one image.");
      return;
    }

    setIsSubmitting(true);

    try {
      const imageUrls: string[] = [];
      for (let i = 0; i < selectedFiles.length; i++) {
        const url = await uploadFile(selectedFiles[i], i);
        imageUrls.push(url);
      }

      const payload = {
        caption: caption.trim(),
        imageUrls,
        location: location ? { text: location } : null,
        category: category || undefined,
        hashtags,
        isPrivate,
        isDraft,
      };

      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to create post");
      }

      setSuccess(isDraft ? "Draft saved" : "Post published");
      setCaption("");
      setSelectedFiles([]);
      setUploadProgress([]);
      setLocation("");
      setCategory("");
      setHashtags([]);
      setIsPrivate(false);
      setIsDraft(false);

      if (!isDraft) {
        router.push("/feed");
        router.refresh();
        return;
      }

      router.refresh();
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium mb-2">Caption</label>
        <textarea
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          className="w-full p-3 border rounded-lg"
          rows={4}
          placeholder="Share your story..."
          maxLength={750}
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Images (up to 5)</label>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileSelect}
          className="w-full p-2 border rounded"
          disabled={selectedFiles.length >= 5}
        />
        {selectedFiles.length > 0 && (
          <div className="mt-3 grid grid-cols-3 gap-3">
            {selectedFiles.map((file, index) => (
              <div key={index} className="relative border rounded overflow-hidden">
                <img
                  src={URL.createObjectURL(file)}
                  alt={`preview-${index}`}
                  className="w-full h-32 object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  className="absolute top-1 right-1 bg-black/60 text-white rounded-full w-6 h-6"
                >
                  ×
                </button>
                {uploadProgress[index] > 0 && uploadProgress[index] < 100 && (
                  <div className="absolute bottom-0 left-0 right-0 bg-gray-200">
                    <div
                      className="bg-blue-500 h-1"
                      style={{ width: `${uploadProgress[index]}%` }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Location</label>
        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="w-full p-3 border rounded-lg"
          placeholder="City, Country or specific place"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Category</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as CategoryOption | "")}
          className="w-full p-3 border rounded-lg"
        >
          <option value="">Select category (optional)</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Hashtags</label>
        <input
          type="text"
          value={hashtags.map((tag) => `#${tag}`).join(", ")}
          onChange={(e) =>
            setHashtags(
              e.target
                .value
                .split(",")
                .map((tag) => tag.trim().replace(/^#/, ""))
                .filter(Boolean)
            )
          }
          className="w-full p-3 border rounded-lg"
          placeholder="#travel, #foodie"
        />
        <div className="flex flex-wrap gap-2 mt-2">
          {["#wanderlust", "#travelgram", "#adventure", "#photography"].map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() =>
                setHashtags((prev) => Array.from(new Set([...prev, tag.replace(/^#/, "")])))}
              className="text-xs bg-gray-100 px-3 py-1 rounded-full hover:bg-gray-200"
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-6 text-sm">
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            checked={isPrivate}
            onChange={(e) => setIsPrivate(e.target.checked)}
          />
          <span>Private (visible only to you)</span>
        </label>
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            checked={isDraft}
            onChange={(e) => setIsDraft(e.target.checked)}
          />
          <span>Save as draft</span>
        </label>
      </div>

      {error && <p className="p-3 bg-red-100 text-red-700 rounded">{error}</p>}
      {success && <p className="p-3 bg-green-100 text-green-700 rounded">{success}</p>}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 disabled:opacity-50"
      >
        {isSubmitting ? "Submitting..." : isDraft ? "Save draft" : "Publish"}
      </button>
    </form>
  );
}
