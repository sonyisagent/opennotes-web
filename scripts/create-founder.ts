import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const tester = await prisma.user.findUnique({ where: { email: "tester@example.com" } });
  if (!tester) {
    throw new Error("tester@example.com not found; seed the database first");
  }

  let founder = await prisma.user.findUnique({ where: { username: "founder" } });
  if (!founder) {
    founder = await prisma.user.create({
      data: {
        email: "founder@example.com",
        username: "founder",
        passwordHash: await bcrypt.hash("Founder!234", 10),
        bio: "Founder account for demoing mutual connections.",
        location: "San Francisco, CA",
        avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=founder",
      },
    });
    console.log("Created founder user");
  } else {
    console.log("Founder already existed, reusing");
  }

  await prisma.follow.upsert({
    where: {
      followerId_followedId: {
        followerId: tester.id,
        followedId: founder.id,
      },
    },
    update: {},
    create: {
      followerId: tester.id,
      followedId: founder.id,
    },
  });

  await prisma.follow.upsert({
    where: {
      followerId_followedId: {
        followerId: founder.id,
        followedId: tester.id,
      },
    },
    update: {},
    create: {
      followerId: founder.id,
      followedId: tester.id,
    },
  });

  console.log("Mutual follow between tester and founder ensured");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
