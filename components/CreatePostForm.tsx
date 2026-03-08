"use client";

import { useState } from "react";
import { FaImage, FaMapMarkerAlt, FaHashtag, FaPaperPlane } from "react-icons/fa";

export default function CreatePostForm() {
  const [caption, setCaption] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setImages(files);
    const urls = files.map((file) => URL.createObjectURL(file));
    setPreviewUrls(urls);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);
    // In a real app, upload images and create post via API
    console.log({ caption, location, category, images });
    setTimeout(() => {
      alert("Post created (simulated)");
      setUploading(false);
      setCaption("");
      setLocation("");
      setCategory("");
      setImages([]);
      setPreviewUrls([]);
    }, 1500);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Image upload */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Upload photos
        </label>
        <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center">
          <FaImage className="h-12 w-12 text-gray-400 mx-auto" />
          <p className="mt-2 text-gray-600">Drag & drop or click to browse</p>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleImageChange}
            className="mt-4 mx-auto block"
          />
          <p className="text-xs text-gray-500 mt-2">Up to 10 images, 5MB each</p>
        </div>
        {previewUrls.length > 0 && (
          <div className="mt-4 grid grid-cols-3 gap-4">
            {previewUrls.map((url, idx) => (
              <img
                key={idx}
                src={url}
                alt={`Preview ${idx}`}
                className="h-32 w-full object-cover rounded-lg"
              />
            ))}
          </div>
        )}
      </div>

      {/* Caption */}
      <div>
        <label htmlFor="caption" className="block text-sm font-medium text-gray-700 mb-2">
          Caption
        </label>
        <textarea
          id="caption"
          rows={4}
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          placeholder="Share your experience..."
        />
      </div>

      {/* Location */}
      <div>
        <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
          <FaMapMarkerAlt className="inline mr-2" />
          Location
        </label>
        <input
          id="location"
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          placeholder="Where was this?"
        />
      </div>

      {/* Category / Hashtags */}
      <div>
        <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
          <FaHashtag className="inline mr-2" />
          Category
        </label>
        <select
          id="category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="">Select a category</option>
          <option value="travel">Travel</option>
          <option value="food">Food</option>
          <option value="hiking">Hiking</option>
          <option value="city">City</option>
          <option value="beach">Beach</option>
          <option value="nature">Nature</option>
          <option value="culture">Culture</option>
        </select>
        <div className="mt-2 flex flex-wrap gap-2">
          {["#wanderlust", "#travelgram", "#adventure", "#photography"].map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setCaption((prev) => `${prev} ${tag}`)}
              className="text-sm bg-gray-100 text-gray-800 px-3 py-1 rounded-full hover:bg-gray-200"
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={uploading || images.length === 0}
        className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg flex items-center justify-center disabled:opacity-50"
      >
        <FaPaperPlane className="mr-2" />
        {uploading ? "Publishing..." : "Publish Post"}
      </button>
    </form>
  );
}