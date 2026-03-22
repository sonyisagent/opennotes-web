import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const founder = await prisma.user.findUnique({ where: { username: "founder" } });
  const tester = await prisma.user.findUnique({ where: { email: "tester@example.com" } });
  if (!founder || !tester) {
    throw new Error("Missing founder or tester user");
  }

  const content =
    "Hey tester, here is a longer-than-fifty-character paragraph so we can validate notifications and messaging flows in the app.";

  await prisma.message.create({
    data: {
      senderId: founder.id,
      recipientId: tester.id,
      content,
    },
  });

  console.log("Message sent from founder to tester");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
