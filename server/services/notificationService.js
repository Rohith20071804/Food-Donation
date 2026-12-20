const prisma = require('../prisma');

async function createNotification({ userId, title, message, relatedType = null, relatedId = null }) {
  if (!userId) return null;
  return prisma.notification.create({
    data: {
      userId,
      title,
      message,
      relatedType,
      relatedId,
    },
  });
}

module.exports = { createNotification };
