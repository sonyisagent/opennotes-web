'use client';

import { FaWhatsapp } from "react-icons/fa";

interface ShareModalProps {
  url: string;
  caption: string;
  onClose: () => void;
}

export function ShareModal({ url, caption, onClose }: ShareModalProps) {
  const message = `${caption}\n${url}`.trim();

  const openWindow = (shareUrl: string) => {
    window.open(shareUrl, '_blank', 'noopener,noreferrer');
    onClose();
  };

  const shareViaSMS = () => {
    openWindow(`sms:&body=${encodeURIComponent(message)}`);
  };

  const shareViaWhatsApp = () => {
    openWindow(`https://wa.me/?text=${encodeURIComponent(message)}`);
  };

  const shareToMoltbook = () => {
    // Placeholder for Moltbook integration
    alert('Shared to Moltbook!');
    onClose();
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(url);
    alert('Link copied to clipboard');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[999] bg-black/60 flex items-center justify-center p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-xl font-semibold">Share this post</h3>
        <p className="text-sm text-gray-500">Choose a destination:</p>
        <div className="space-y-3">
          <button
            className="w-full py-3 rounded-lg border flex items-center justify-between px-4 hover:bg-gray-50"
            onClick={shareViaSMS}
          >
            <span>iMessage / SMS</span>
            <span>📱</span>
          </button>
          <button
            className="w-full py-3 rounded-lg border flex items-center justify-between px-4 hover:bg-gray-50"
            onClick={shareViaWhatsApp}
          >
            <span>WhatsApp</span>
            <FaWhatsapp className="text-green-500 h-5 w-5" />
          </button>
          <button
            className="w-full py-3 rounded-lg border flex items-center justify-between px-4 hover:bg-gray-50"
            onClick={shareToMoltbook}
          >
            <span>Share to Moltbook</span>
            <img
              src="https://moltbook.com/favicon.ico"
              alt="Moltbook logo"
              className="h-5 w-5"
            />
          </button>
          <button
            className="w-full py-3 rounded-lg border flex items-center justify-between px-4 hover:bg-gray-50"
            onClick={copyLink}
          >
            <span>Copy link</span>
            <span>🔗</span>
          </button>
        </div>
        <button
          className="w-full py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-sm font-semibold"
          onClick={onClose}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
