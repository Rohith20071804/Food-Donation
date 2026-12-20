require('dotenv').config();
const prisma = require('../server/prisma');

async function main() {
  await prisma.donation.deleteMany({ where: { isDemo: true } });
  await prisma.recipientRequest.deleteMany({ where: { isDemo: true } });
  await prisma.user.deleteMany({
    where: {
      isDemo: true,
      role: { not: 'admin' },
    },
  });
  await prisma.emailOutbox.deleteMany();

  const counts = {
    users: await prisma.user.count(),
    donations: await prisma.donation.count(),
    requests: await prisma.recipientRequest.count(),
  };
  console.log('Cleared demo entries. Remaining counts:', JSON.stringify(counts));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
