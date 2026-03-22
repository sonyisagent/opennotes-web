import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { MessageComposer } from "@/components/MessageComposer";

interface NotificationsPageProps {
  searchParams: Promise<{ compose?: string }>;
}

export default async function NotificationsPage({ searchParams }: NotificationsPageProps) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect("/login");
  }
  const viewerId = session.user.id;
  const { compose } = await searchParams;

  const [following, followers] = await Promise.all([
    prisma.follow.findMany({
      where: { followerId: viewerId },
      select: {
        followedId: true,
        followed: { select: { id: true, username: true, avatarUrl: true } },
      },
    }),
    prisma.follow.findMany({
      where: { followedId: viewerId },
      select: {
        followerId: true,
        follower: { select: { id: true, username: true, avatarUrl: true } },
      },
    }),
  ]);

  const followerIds = new Set(followers.map((f) => f.followerId));
  const mutuals = following.filter((f) => followerIds.has(f.followedId));
  const oneWay = following.filter((f) => !followerIds.has(f.followedId));

  const followeeIds = following.map((f) => f.followedId);
  const lastMessages = await prisma.message.findMany({
    where: {
      OR: followeeIds.map((id) => ({
        OR: [
          { senderId: viewerId, recipientId: id },
          { senderId: id, recipientId: viewerId },
        ],
      })),
    },
    orderBy: { createdAt: "desc" },
  });

  const lastMessageMap = new Map<string, (typeof lastMessages)[number]>();
  for (const message of lastMessages) {
    const otherId = message.senderId === viewerId ? message.recipientId : message.senderId;
    if (!lastMessageMap.has(otherId)) {
      lastMessageMap.set(otherId, message);
    }
  }

  const composeUser = compose ? await prisma.user.findUnique({ where: { username: compose } }) : null;
  const targetFollow = composeUser
    ? following.find((entry) => entry.followedId === composeUser.id)
    : null;
  const targetIsMutual = composeUser ? followerIds.has(composeUser.id) : false;
  const targetLastMessage = composeUser ? lastMessageMap.get(composeUser.id) : undefined;
  const targetDisabledReason = !composeUser
    ? ""
    : !targetFollow
    ? "You can only message people you follow"
    : targetIsMutual
    ? null
    : targetLastMessage && targetLastMessage.senderId === viewerId
    ? "Awaiting reply"
    : null;

  const conversation = composeUser
    ? await prisma.message.findMany({
        where: {
          OR: [
            { senderId: viewerId, recipientId: composeUser.id },
            { senderId: composeUser.id, recipientId: viewerId },
          ],
        },
        orderBy: { createdAt: "asc" },
        take: 50,
      })
    : [];

  if (composeUser) {
    await prisma.message.updateMany({
      where: {
        senderId: composeUser.id,
        recipientId: viewerId,
        isRead: false,
      },
      data: { isRead: true },
    });
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-10">
      <div>
        <h1 className="text-3xl font-bold">Messages</h1>
        <p className="text-gray-600">Reach out to travelers you follow. Mutual connections have unlimited chats; one-way follows require a reply before you can send again.</p>
      </div>

      {composeUser && targetFollow && (
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <img
              src={
                composeUser.avatarUrl ||
                `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(composeUser.username)}`
              }
              alt={composeUser.username}
              className="h-12 w-12 rounded-full border"
            />
            <div>
              <p className="font-semibold">Chat with {composeUser.username}</p>
              {!targetIsMutual && <p className="text-xs text-gray-500">One-way follow · wait for replies between messages.</p>}
            </div>
          </div>

          <div className="border rounded-xl p-4 space-y-3 max-h-80 overflow-y-auto">
            {conversation.length === 0 && (
              <p className="text-sm text-gray-500">No messages yet.</p>
            )}
            {conversation.map((message) => (
              <div key={message.id} className="text-sm">
                <span className="font-semibold mr-2">
                  {message.senderId === viewerId ? "You" : composeUser.username}
                </span>
                <span>{message.content}</span>
                <span className="ml-2 text-xs text-gray-400">
                  {new Date(message.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>

          <MessageComposer
            recipientId={composeUser.id}
            recipientName={composeUser.username}
            disabledReason={targetDisabledReason}
          />
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Mutual connections</h2>
        {mutuals.length === 0 ? (
          <p className="text-gray-500 text-sm">No mutual connections yet.</p>
        ) : (
          <ul className="space-y-2">
            {mutuals.map((entry) => {
              const lastMessage = lastMessageMap.get(entry.followedId);
              const previewPrefix = lastMessage
                ? lastMessage.senderId === viewerId
                  ? "You"
                  : entry.followed.username
                : null;
              return (
                <li key={entry.followedId} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={
                        entry.followed.avatarUrl ||
                        `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(entry.followed.username)}`
                      }
                      alt={entry.followed.username}
                      className="h-10 w-10 rounded-full border"
                    />
                    <div>
                      <p className="font-semibold">{entry.followed.username}</p>
                      {lastMessage && (
                        <p className="text-xs text-gray-600 mt-1 line-clamp-1">
                          <span className="font-semibold">{previewPrefix}:</span> {lastMessage.content}
                        </p>
                      )}
                    </div>
                  </div>
                  <Link
                    href={`/notifications?compose=${entry.followed.username}`}
                    className="text-sm text-indigo-600 hover:underline cursor-pointer"
                  >
                    Message
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Following (awaiting replies)</h2>
        {oneWay.length === 0 ? (
          <p className="text-gray-500 text-sm">You follow everyone who follows you back.</p>
        ) : (
          <ul className="space-y-2">
            {oneWay.map((entry) => {
              const lastMessage = lastMessageMap.get(entry.followedId);
              const awaitingReply = lastMessage && lastMessage.senderId === viewerId;
              const previewPrefix = lastMessage
                ? lastMessage.senderId === viewerId
                  ? "You"
                  : entry.followed.username
                : null;
              return (
                <li key={entry.followedId} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={
                        entry.followed.avatarUrl ||
                        `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(entry.followed.username)}`
                      }
                      alt={entry.followed.username}
                      className="h-10 w-10 rounded-full border"
                    />
                    <div>
                      <p className="font-semibold">{entry.followed.username}</p>
                      <p className="text-xs text-gray-500">
                        {awaitingReply ? "Waiting for reply" : "You can send one message"}
                      </p>
                      {lastMessage && (
                        <p className="text-xs text-gray-600 mt-1 line-clamp-1">
                          <span className="font-semibold">{previewPrefix}:</span> {lastMessage.content}
                        </p>
                      )}
                    </div>
                  </div>
                  <Link
                    href={`/notifications?compose=${entry.followed.username}`}
                    className={`text-sm ${awaitingReply ? "text-gray-400" : "text-indigo-600 hover:underline"}`}
                    aria-disabled={awaitingReply}
                  >
                    {awaitingReply ? "Pending" : "Message"}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
