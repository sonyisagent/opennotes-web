"use client";

import { useState } from "react";
import { FaTh, FaBookmark, FaUserTag } from "react-icons/fa";

export default function ProfileTabs() {
  const [active, setActive] = useState("posts");

  const tabs = [
    { id: "posts", label: "Posts", icon: <FaTh /> },
    { id: "saved", label: "Saved", icon: <FaBookmark /> },
    { id: "tagged", label: "Tagged", icon: <FaUserTag /> },
  ];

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
    </div>
  );
}