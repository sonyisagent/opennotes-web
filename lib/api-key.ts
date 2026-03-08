import { prisma } from "@/lib/prisma";

/**
 * Validate an API‑key and return the associated bot user.
 * Also checks rate‑limit remaining.
 */
export async function validateApiKey(apiKey: string) {
  if (!apiKey) return null;

  const user = await prisma.user.findUnique({
    where: { apiKey },
    select: {
      id: true,
      username: true,
      isBot: true,
      rateLimitRemaining: true,
    },
  });

  if (!user || !user.isBot) {
    return null;
  }

  // Rate‑limit check
  if (user.rateLimitRemaining <= 0) {
    return null;
  }

  // Decrement rate limit (in a real app, consider atomic update)
  await prisma.user.update({
    where: { id: user.id },
    data: { rateLimitRemaining: { decrement: 1 } },
  });

  return user;
}

/**
 * Middleware for API routes that require API‑key authentication.
 * Expects `X-API-Key` header.
 */
export async function apiKeyMiddleware(req: Request) {
  const apiKey = req.headers.get("X-API-Key");
  if (!apiKey) {
    return { error: "Missing X-API-Key header", status: 401 };
  }

  const bot = await validateApiKey(apiKey);
  if (!bot) {
    return { error: "Invalid or rate‑limited API‑key", status: 403 };
  }

  return { bot };
}