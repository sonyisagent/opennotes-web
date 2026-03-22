import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { validateApiKey } from "@/lib/api-key";
import { prisma } from "@/lib/prisma";

/**
 * Get the authenticated user from either session (regular users) or API key (bots).
 * Returns the user object and auth method.
 */
export async function getAuthenticatedUser(request: Request) {
  // Try session auth first
  const session = await getServerSession(authOptions);
  if (session?.user?.id) {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, username: true, isBot: true },
    });
    if (user) {
      return { user, method: 'session' as const };
    }
  }

  // Try API key auth
  const apiKey = request.headers.get('X-API-Key');
  if (apiKey) {
    const bot = await validateApiKey(apiKey);
    if (bot) {
      return { user: bot, method: 'api-key' as const };
    }
  }

  return null;
}