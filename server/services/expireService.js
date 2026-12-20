const prisma = require('../prisma');
const { createNotification } = require('./notificationService');
const { sendDonationInactiveEmail } = require('./emailService');

function estimateWeightKg(quantity, unit) {
  const num = parseFloat(quantity);
  if (!num || Number.isNaN(num) || num <= 0) return 2;
  const u = String(unit || '').toLowerCase();
  if (u === 'kg' || u === 'litres') return Number(num.toFixed(1));
  if (u === 'meals') return Number(Math.max(1, num * 0.35).toFixed(1));
  if (u === 'packets' || u === 'pieces') return Number(Math.max(1, num * 0.25).toFixed(1));
  return Number(Math.max(1, num * 0.5).toFixed(1));
}

async function autoRouteToComposting(donation) {
  const batchCode = `COMP-${donation.code}`;
  const existing = await prisma.compostRequest.findUnique({ where: { batchCode } });
  if (existing) return existing;

  return prisma.compostRequest.create({
    data: {
      batchCode,
      foodDescription: `${donation.foodName} (Auto-routed from expired ${donation.code})`,
      weightKg: estimateWeightKg(donation.quantity, donation.unit),
      area: donation.pickupArea || 'Local Hub',
      method: 'Auto Composting Pickup',
      contactName: donation.contactPerson || donation.donor?.fullName || 'Donor',
      contactPhone: donation.contactPhone || donation.donor?.phone || 'N/A',
      status: 'Auto-Scheduled for Composting',
    },
  });
}

async function expireOverdueDonations() {
  const now = new Date();
  const overdue = await prisma.donation.findMany({
    where: {
      isDraft: false,
      status: { in: ['Pending', 'Accepted', 'On the Way'] },
      safeToEatUntil: { lt: now },
    },
    include: {
      donor: true,
    },
  });

  let count = 0;
  for (const donation of overdue) {
    const updated = await prisma.donation.updateMany({
      where: {
        id: donation.id,
        status: donation.status,
      },
      data: {
        status: 'Expired',
        expiredAt: now,
        statusNote: 'Expired before pickup — automatically routed to Composting Hub',
      },
    });

    if (updated.count > 0) {
      count += 1;
      const compostBatch = await autoRouteToComposting(donation);

      await createNotification({
        userId: donation.donorId,
        title: `Donation ${donation.code} expired & routed to composting`,
        message: `Your donation ${donation.code} expired before pickup and was automatically scheduled for composting (${compostBatch.batchCode}, ${compostBatch.weightKg} kg).`,
        relatedType: 'donation',
        relatedId: donation.id,
      });
      if (donation.donor?.email) {
        await sendDonationInactiveEmail({
          toEmail: donation.donor.email,
          code: donation.code,
          reasonType: 'expired',
        });
      }
    }
  }

  // Ensure any already-expired donations are also auto-routed to composting if not yet logged
  const expiredUnrouted = await prisma.donation.findMany({
    where: { isDraft: false, status: 'Expired' },
    include: { donor: true },
  });
  for (const d of expiredUnrouted) {
    await autoRouteToComposting(d);
  }

  return count;
}

function startExpireJob(intervalMs = 60000) {
  expireOverdueDonations().catch((err) => console.error('[ExpireJob] Initial run error:', err));
  return setInterval(() => {
    expireOverdueDonations().catch((err) => console.error('[ExpireJob] Run error:', err));
  }, intervalMs);
}

module.exports = { expireOverdueDonations, startExpireJob };
