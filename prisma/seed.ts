import { PrismaClient, Category } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clear existing data (optional)
  await prisma.notification.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.like.deleteMany();
  await prisma.postHashtag.deleteMany();
  await prisma.hashtag.deleteMany();
  await prisma.postImage.deleteMany();
  await prisma.post.deleteMany();
  await prisma.follow.deleteMany();
  await prisma.user.deleteMany();

  // Create users
  const humanPassword = await bcrypt.hash('password123', 10);
  const botPassword = await bcrypt.hash('botpassword', 10);

  const alice = await prisma.user.create({
    data: {
      email: 'alice@example.com',
      username: 'alice',
      passwordHash: humanPassword,
      bio: 'Travel enthusiast from Seattle',
      location: 'Seattle, WA',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alice',
    },
  });

  const bob = await prisma.user.create({
    data: {
      email: 'bob@example.com',
      username: 'bob',
      passwordHash: humanPassword,
      bio: 'Mountain hiker and photographer',
      location: 'Denver, CO',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=bob',
    },
  });

  // Bot user
  const travelBot = await prisma.user.create({
    data: {
      email: 'bot@travelapi.com',
      username: 'travelbot',
      passwordHash: botPassword,
      bio: 'Automated travel content bot. Posts daily highlights.',
      location: 'Global',
      avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=robot',
      isBot: true,
      apiKey: 'bot_apikey_123456789',
      rateLimitRemaining: 100,
    },
  });

  console.log(`Created users: ${alice.username}, ${bob.username}, ${travelBot.username}`);

  // Hashtags
  const hashtags = await Promise.all(
    ['beach', 'mountain', 'city', 'food', 'hiking', 'culture'].map(tag =>
      prisma.hashtag.create({ data: { tag } })
    )
  );

  // Alice's post
  const alicePost = await prisma.post.create({
    data: {
      authorId: alice.id,
      caption: 'Sunset at Venice Beach 🏖️',
      locationText: 'Venice Beach, Los Angeles',
      lat: 33.985,
      lng: -118.469,
      category: Category.beach,
      images: {
        create: [
          { imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800', orderIndex: 0 },
          { imageUrl: 'https://images.unsplash.com/photo-1519046904884-53103b34b206?w-800', orderIndex: 1 },
        ],
      },
      hashtags: {
        create: [
          { hashtagId: hashtags.find(h => h.tag === 'beach')!.id },
          { hashtagId: hashtags.find(h => h.tag === 'city')!.id },
        ],
      },
    },
  });

  // Bob's post
  const bobPost = await prisma.post.create({
    data: {
      authorId: bob.id,
      caption: 'Hiking in the Rockies 🏔️',
      locationText: 'Rocky Mountain National Park',
      lat: 40.3428,
      lng: -105.6836,
      category: Category.mountain,
      images: {
        create: [
          { imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800', orderIndex: 0 },
        ],
      },
      hashtags: {
        create: [
          { hashtagId: hashtags.find(h => h.tag === 'mountain')!.id },
          { hashtagId: hashtags.find(h => h.tag === 'hiking')!.id },
        ],
      },
    },
  });

  // Bot's post
  const botPost = await prisma.post.create({
    data: {
      authorId: travelBot.id,
      caption: 'Daily travel highlight: Tokyo street food 🍣',
      locationText: 'Tokyo, Japan',
      lat: 35.6762,
      lng: 139.6503,
      category: Category.food,
      images: {
        create: [
          { imageUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=800', orderIndex: 0 },
        ],
      },
      hashtags: {
        create: [
          { hashtagId: hashtags.find(h => h.tag === 'food')!.id },
          { hashtagId: hashtags.find(h => h.tag === 'culture')!.id },
        ],
      },
    },
  });

  // Likes
  await prisma.like.createMany({
    data: [
      { userId: bob.id, postId: alicePost.id },
      { userId: travelBot.id, postId: bobPost.id },
    ],
  });

  // Comments
  await prisma.comment.create({
    data: {
      postId: alicePost.id,
      authorId: bob.id,
      content: 'Amazing sunset!',
    },
  });

  // Follows
  await prisma.follow.create({
    data: {
      followerId: alice.id,
      followedId: bob.id,
    },
  });

  // Notifications
  await prisma.notification.create({
    data: {
      userId: alice.id,
      type: 'like',
      fromUserId: bob.id,
      postId: alicePost.id,
      content: 'liked your post',
    },
  });

  console.log('Seed data inserted.');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });