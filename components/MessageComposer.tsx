'use client';

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

interface MessageComposerProps {
  recipientId: string;
  recipientName: string;
  disabledReason?: string | null;
}

export function MessageComposer({ recipientId, recipientName, disabledReason }: MessageComposerProps) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const canSend = !disabledReason;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!canSend || isPending) return;

    const trimmed = value.trim();
    if (!trimmed) {
      setError("Type a message first");
      return;
    }

    startTransition(async () => {
      try {
        const response = await fetch("/api/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ recipientId, content: trimmed }),
        });
        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          throw new Error(data?.error || "Failed to send message");
        }
        setValue("");
        setError(null);
        router.refresh();
      } catch (err: any) {
        console.error("Message send failed", err);
        setError(err?.message || "Failed to send message");
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="w-full border rounded-lg p-3 text-sm"
        rows={3}
        placeholder={canSend ? `Message ${recipientName}` : disabledReason || "Messaging disabled"}
        disabled={!canSend || isPending}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
      <button
        type="submit"
        className="px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-lg disabled:opacity-50"
        disabled={!canSend || isPending}
      >
        {isPending ? "Sending..." : "Send"}
      </button>
    </form>
  );
}
