import { config as loadEnv } from 'dotenv';
import { PrismaClient, Category } from '@prisma/client';
import bcrypt from 'bcryptjs';

loadEnv({ path: '.env' });
loadEnv({ path: '.env.local' });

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
  const testerPassword = await bcrypt.hash('TestUser!234', 10);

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

  const tester = await prisma.user.create({
    data: {
      email: 'tester@example.com',
      username: 'tester',
      passwordHash: testerPassword,
      bio: 'QA account for scripted flows.',
      location: 'Test Lab',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=tester',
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

  const extraUsers = [
    {
      email: 'charlie@example.com',
      username: 'charlie',
      bio: 'Digital nomad chasing good coffee and rooftops.',
      location: 'Lisbon, Portugal',
    },
    {
      email: 'dana@example.com',
      username: 'danawanders',
      bio: 'Street-food obsessed videographer.',
      location: 'Bangkok, Thailand',
    },
    {
      email: 'ethan@example.com',
      username: 'ethan.explorer',
      bio: 'Climber + alpine guide documenting glaciers.',
      location: 'Chamonix, France',
    },
    {
      email: 'fiona@example.com',
      username: 'fionaflights',
      bio: 'AvGeek collecting aviation lounges.',
      location: 'Singapore',
    },
    {
      email: 'gina@example.com',
      username: 'ginagoes',
      bio: 'Road-trip storyteller and illustrator.',
      location: 'Austin, TX',
    },
  ];

  await Promise.all(
    extraUsers.map((profile, index) =>
      prisma.user.create({
        data: {
          ...profile,
          passwordHash: humanPassword,
          avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(profile.username)}`,
        },
      })
    )
  );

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
          { imageUrl: '/sample-images/venice.jpg', orderIndex: 0 },
          { imageUrl: '/sample-images/venice-alt.jpg', orderIndex: 1 },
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
          { imageUrl: '/sample-images/rockies.jpg', orderIndex: 0 },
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
          { imageUrl: '/sample-images/tokyo.jpg', orderIndex: 0 },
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
  console.log('Tester login: tester@example.com / TestUser!234');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
