const express = require('express');
const prisma = require('../prisma');
const { authenticate, requireRole } = require('../middleware/auth');
const { upload, handleUploadError } = require('../middleware/upload');
const { createNotification } = require('../services/notificationService');
const {
  sendDonationAcceptedDonorEmail,
  sendDonationAcceptedNgoEmail,
  sendDonationCollectedEmail,
  sendDonationDeliveredEmail,
} = require('../services/emailService');

const router = express.Router();
router.use(authenticate, requireRole('ngo'));

function formatTimeShort(dt) {
  return new Date(dt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

function haversineKm(lat1, lon1, lat2, lon2) {
  if ([lat1, lon1, lat2, lon2].some((v) => v === null || v === undefined || Number.isNaN(Number(v)))) {
    return null;
  }
  const toRad = (deg) => (Number(deg) * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

// GET /api/ngo/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const ngoId = req.user.id;
    const ngoProfile = req.user.ngoProfile;
    const isApproved = ngoProfile?.verificationStatus === 'approved';

    const [availableCount, pickups, openRequestsCount] = await Promise.all([
      isApproved
        ? prisma.donation.count({
            where: { isDraft: false, status: 'Pending', safeToEatUntil: { gt: new Date() } },
          })
        : Promise.resolve(0),
      prisma.donation.findMany({
        where: { acceptedNgoId: ngoId },
        orderBy: { updatedAt: 'desc' },
      }),
      isApproved
        ? prisma.recipientRequest.count({ where: { status: 'Request Received' } })
        : Promise.resolve(0),
    ]);

    const acceptedPickups = pickups.filter((p) =>
      ['Accepted', 'On the Way', 'Collected'].includes(p.status)
    ).length;
    const completedDeliveries = pickups.filter((p) => p.status === 'Delivered').length;

    return res.json({
      verificationStatus: ngoProfile?.verificationStatus || 'submitted',
      decisionReason: ngoProfile?.decisionReason || null,
      ngoName: ngoProfile?.ngoName || req.user.fullName,
      summary: {
        newDonationsNearby: availableCount,
        acceptedPickups,
        completedDeliveries,
        openRecipientRequests: openRequestsCount,
      },
    });
  } catch (err) {
    console.error('NGO dashboard error:', err);
    return res.status(500).json({ error: 'Something went wrong on our side. Please try again soon.' });
  }
});

// GET /api/ngo/donations/available
router.get('/donations/available', async (req, res) => {
  try {
    const isApproved = req.user.ngoProfile?.verificationStatus === 'approved';
    if (!isApproved) {
      return res.json({ approved: false, donations: [] });
    }

    const { foodCategory, area, vegetarianOnly, pickupTime, lat, lng, maxDistanceKm } = req.query;
    const where = {
      isDraft: false,
      status: 'Pending',
      safeToEatUntil: { gt: new Date() },
    };

    if (foodCategory && foodCategory !== 'All') {
      where.foodCategory = foodCategory;
    }
    if (vegetarianOnly === 'true') {
      where.foodType = 'Vegetarian';
    }
    if (area && area.trim()) {
      where.pickupArea = { contains: area.trim() };
    }
    if (pickupTime === 'today') {
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);
      where.pickupWindowStart = { lte: endOfDay };
    }

    const donations = await prisma.donation.findMany({
      where,
      orderBy: { safeToEatUntil: 'asc' },
      select: {
        id: true,
        code: true,
        foodName: true,
        foodCategory: true,
        foodType: true,
        quantity: true,
        unit: true,
        pickupArea: true,
        pickupPin: true,
        latitude: true,
        longitude: true,
        pickupWindowStart: true,
        pickupWindowEnd: true,
        safeToEatUntil: true,
        storageCondition: true,
        allergens: true,
        status: true,
      },
    });

    const refLat = lat !== undefined && lat !== '' ? Number(lat) : req.user.latitude;
    const refLng = lng !== undefined && lng !== '' ? Number(lng) : req.user.longitude;
    const maxKm = maxDistanceKm ? Number(maxDistanceKm) : null;

    let enriched = donations.map((d) => ({
      ...d,
      distanceKm: haversineKm(refLat, refLng, d.latitude, d.longitude),
    }));

    if (maxKm && !Number.isNaN(maxKm)) {
      enriched = enriched.filter((d) => d.distanceKm === null || d.distanceKm <= maxKm);
    }

    if (refLat !== null && refLat !== undefined && refLng !== null && refLng !== undefined) {
      enriched.sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));
    }

    return res.json({ approved: true, donations: enriched });
  } catch (err) {
    console.error('NGO available donations error:', err);
    return res.status(500).json({ error: 'Something went wrong on our side. Please try again soon.' });
  }
});

// POST /api/ngo/donations/:id/accept
router.post('/donations/:id/accept', async (req, res) => {
  try {
    if (req.user.ngoProfile?.verificationStatus !== 'approved') {
      return res.status(403).json({ error: 'You need to be verified before you can accept donations.' });
    }

    const now = new Date();
    const updated = await prisma.donation.updateMany({
      where: {
        id: req.params.id,
        isDraft: false,
        status: 'Pending',
        safeToEatUntil: { gt: now },
      },
      data: {
        status: 'Accepted',
        acceptedNgoId: req.user.id,
        acceptedAt: now,
      },
    });

    if (updated.count === 0) {
      const existing = await prisma.donation.findUnique({ where: { id: req.params.id } });
      if (!existing) {
        return res.status(404).json({ error: 'We could not find this donation. It may have been removed.' });
      }
      if (existing.status === 'Expired') {
        return res.status(400).json({ error: 'This donation has expired because the safe-to-eat time has passed.' });
      }
      return res.status(409).json({ error: 'Sorry, another NGO has already accepted this donation.' });
    }

    const donation = await prisma.donation.findUnique({
      where: { id: req.params.id },
      include: { donor: true },
    });

    const ngoName = req.user.ngoProfile.ngoName;
    const startTime = formatTimeShort(donation.pickupWindowStart);
    const endTime = formatTimeShort(donation.pickupWindowEnd);
    const safeTime = formatTimeShort(donation.safeToEatUntil);

    await createNotification({
      userId: donation.donorId,
      title: `${ngoName} accepted ${donation.code}`,
      message: `${ngoName} will collect your donation between ${startTime} and ${endTime}.`,
      relatedType: 'donation',
      relatedId: donation.id,
    });

    await sendDonationAcceptedDonorEmail({
      toEmail: donation.donor.email,
      ngoName,
      foodName: donation.foodName,
      startTime,
      endTime,
      ngoPhone: req.user.phone,
    });

    await sendDonationAcceptedNgoEmail({
      toEmail: req.user.email,
      foodName: donation.foodName,
      quantity: donation.quantity,
      unit: donation.unit,
      address: donation.pickupAddress,
      startTime,
      endTime,
      safeToEatTime: safeTime,
    });

    return res.json({
      message: `You have accepted this donation. Please collect it by ${endTime}.`,
      donation,
    });
  } catch (err) {
    console.error('Accept donation error:', err);
    return res.status(500).json({ error: 'Something went wrong on our side. Please try again soon.' });
  }
});

// POST /api/ngo/donations/:id/status
router.post('/donations/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['On the Way', 'Collected', 'Delivered'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: 'Invalid status update.' });
    }

    const donation = await prisma.donation.findUnique({
      where: { id: req.params.id },
      include: { donor: true },
    });

    if (!donation || donation.acceptedNgoId !== req.user.id) {
      return res.status(404).json({ error: 'We could not find this donation. It may have been removed.' });
    }

    const now = new Date();
    const data = { status };
    if (status === 'On the Way') data.onTheWayAt = now;
    if (status === 'Collected') data.collectedAt = now;
    if (status === 'Delivered') data.deliveredAt = now;

    const updated = await prisma.donation.update({
      where: { id: donation.id },
      data,
    });

    const ngoName = req.user.ngoProfile?.ngoName || req.user.fullName;

    if (status === 'On the Way') {
      await createNotification({
        userId: donation.donorId,
        title: `NGO on the way for ${donation.code}`,
        message: 'The NGO is on the way to your location.',
        relatedType: 'donation',
        relatedId: donation.id,
      });
    } else if (status === 'Collected') {
      await createNotification({
        userId: donation.donorId,
        title: `Donation ${donation.code} collected`,
        message: `Your donation has been collected. Thank you! ${ngoName} has collected your food. We will let you know when it is delivered.`,
        relatedType: 'donation',
        relatedId: donation.id,
      });
      await sendDonationCollectedEmail({
        toEmail: donation.donor.email,
        ngoName,
      });
    } else if (status === 'Delivered') {
      await createNotification({
        userId: donation.donorId,
        title: `Donation ${donation.code} delivered`,
        message: 'Your food has been delivered to people in need. Thank you for making a difference.',
        relatedType: 'donation',
        relatedId: donation.id,
      });
      await sendDonationDeliveredEmail({
        toEmail: donation.donor.email,
      });
    }

    return res.json({
      message: 'Your changes have been saved.',
      donation: updated,
    });
  } catch (err) {
    console.error('Update donation status error:', err);
    return res.status(500).json({ error: 'Something went wrong on our side. Please try again soon.' });
  }
});

// GET /api/ngo/pickups
router.get('/pickups', async (req, res) => {
  try {
    const pickups = await prisma.donation.findMany({
      where: { acceptedNgoId: req.user.id },
      orderBy: { updatedAt: 'desc' },
      include: {
        donor: {
          select: { fullName: true, phone: true, donorProfile: true },
        },
      },
    });
    return res.json({ pickups });
  } catch (err) {
    console.error('NGO pickups error:', err);
    return res.status(500).json({ error: 'Something went wrong on our side. Please try again soon.' });
  }
});

// GET /api/ngo/requests
router.get('/requests', async (req, res) => {
  try {
    const isApproved = req.user.ngoProfile?.verificationStatus === 'approved';
    if (!isApproved) {
      return res.json({ approved: false, requests: [] });
    }

    const requests = await prisma.recipientRequest.findMany({
      where: {
        OR: [{ status: 'Request Received' }, { matchedNgoId: req.user.id }],
      },
      orderBy: { createdAt: 'desc' },
      include: {
        recipient: {
          select: { fullName: true, phone: true, area: true },
        },
      },
    });

    const safeRequests = requests.map((r) => {
      const isMatchedToMe = r.matchedNgoId === req.user.id;
      const parts = (r.recipient.fullName || '').split(' ');
      const shortName = parts.length > 1 ? `${parts[0]} ${parts[1][0]}.` : r.recipient.fullName;

      return {
        id: r.id,
        code: r.code,
        peopleCount: r.peopleCount,
        peopleNotes: r.peopleNotes,
        neededWhen: r.neededWhen,
        neededDate: r.neededDate,
        area: r.area,
        pinCode: r.pinCode,
        foodPreference: r.foodPreference,
        notes: r.notes,
        status: r.status,
        matchedToMe: isMatchedToMe,
        recipientName: isMatchedToMe ? r.recipient.fullName : shortName,
        recipientPhone: isMatchedToMe ? r.recipient.phone : null,
      };
    });

    return res.json({ approved: true, requests: safeRequests });
  } catch (err) {
    console.error('NGO requests error:', err);
    return res.status(500).json({ error: 'Something went wrong on our side. Please try again soon.' });
  }
});

// POST /api/ngo/requests/:id/offer
router.post('/requests/:id/offer', async (req, res) => {
  try {
    if (req.user.ngoProfile?.verificationStatus !== 'approved') {
      return res.status(403).json({ error: 'You need to be verified before you can accept donations.' });
    }

    const updated = await prisma.recipientRequest.updateMany({
      where: {
        id: req.params.id,
        status: 'Request Received',
      },
      data: {
        status: 'NGO Matched',
        matchedNgoId: req.user.id,
      },
    });

    if (updated.count === 0) {
      return res.status(409).json({ error: 'This request has already been matched.' });
    }

    const request = await prisma.recipientRequest.findUnique({
      where: { id: req.params.id },
    });

    const ngoName = req.user.ngoProfile.ngoName;
    await createNotification({
      userId: request.recipientId,
      title: `Good news! ${ngoName} will help you.`,
      message: `Good news! ${ngoName} will help you. They may call you on ${req.user.phone}.`,
      relatedType: 'request',
      relatedId: request.id,
    });

    return res.json({ message: 'You have been matched with this request.', request });
  } catch (err) {
    console.error('Offer help error:', err);
    return res.status(500).json({ error: 'Something went wrong on our side. Please try again soon.' });
  }
});

// POST /api/ngo/requests/:id/status
router.post('/requests/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['Food on the Way', 'Ready for Pickup', 'Completed'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: 'Invalid status update.' });
    }

    const request = await prisma.recipientRequest.findUnique({
      where: { id: req.params.id },
    });
    if (!request || request.matchedNgoId !== req.user.id) {
      return res.status(404).json({ error: 'Request not found.' });
    }

    const updated = await prisma.recipientRequest.update({
      where: { id: request.id },
      data: { status },
    });

    await createNotification({
      userId: request.recipientId,
      title: `Request ${request.code}: ${status}`,
      message: `Your food request ${request.code} status is now: ${status}.`,
      relatedType: 'request',
      relatedId: request.id,
    });

    return res.json({ message: 'Your changes have been saved.', request: updated });
  } catch (err) {
    console.error('Update request status error:', err);
    return res.status(500).json({ error: 'Something went wrong on our side. Please try again soon.' });
  }
});

// GET /api/ngo/verification
router.get('/verification', (req, res) => {
  return res.json({ ngoProfile: req.user.ngoProfile });
});

// POST /api/ngo/verification
router.post(
  '/verification',
  upload.fields([
    { name: 'certFile', maxCount: 1 },
    { name: 'idFile', maxCount: 1 },
  ]),
  handleUploadError,
  async (req, res) => {
    try {
      const certFile = req.files?.certFile?.[0];
      const idFile = req.files?.idFile?.[0];
      const { officeAddress, areasServed, pickupCapacity, contactPersonName } = req.body;

      const current = req.user.ngoProfile;
      const updated = await prisma.ngoProfile.update({
        where: { id: current.id },
        data: {
          officeAddress: officeAddress ? officeAddress.trim() : current.officeAddress,
          areasServed: areasServed ? areasServed.trim() : current.areasServed,
          pickupCapacity: pickupCapacity !== undefined ? pickupCapacity.trim() : current.pickupCapacity,
          contactPersonName: contactPersonName ? contactPersonName.trim() : current.contactPersonName,
          certFilePath: certFile ? `/uploads/${certFile.filename}` : current.certFilePath,
          idFilePath: idFile ? `/uploads/${idFile.filename}` : current.idFilePath,
          verificationStatus: 'submitted',
          decisionReason: null,
        },
      });

      return res.json({
        message: 'Thank you! Your NGO details have been submitted. Our team is reviewing them.',
        ngoProfile: updated,
      });
    } catch (err) {
      console.error('NGO verification update error:', err);
      return res.status(500).json({ error: 'Something went wrong on our side. Please try again soon.' });
    }
  }
);

// GET /api/ngo/profile
router.get('/profile', (req, res) => {
  const { passwordHash, ...user } = req.user;
  return res.json({ user });
});

// PATCH /api/ngo/profile
router.patch('/profile', async (req, res) => {
  try {
    const { phone, contactPersonName, officeAddress, areasServed, pickupCapacity } = req.body;
    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        phone: phone ? phone.trim() : req.user.phone,
        fullName: contactPersonName ? contactPersonName.trim() : req.user.fullName,
        address: officeAddress !== undefined ? officeAddress.trim() : req.user.address,
        area: areasServed !== undefined ? areasServed.trim() : req.user.area,
        ngoProfile: {
          update: {
            contactPersonName: contactPersonName
              ? contactPersonName.trim()
              : req.user.ngoProfile.contactPersonName,
            officeAddress: officeAddress ? officeAddress.trim() : req.user.ngoProfile.officeAddress,
            areasServed: areasServed ? areasServed.trim() : req.user.ngoProfile.areasServed,
            pickupCapacity:
              pickupCapacity !== undefined ? pickupCapacity.trim() : req.user.ngoProfile.pickupCapacity,
          },
        },
      },
      include: { ngoProfile: true },
    });

    const { passwordHash, ...safe } = updated;
    return res.json({ message: 'Your changes have been saved.', user: safe });
  } catch (err) {
    console.error('NGO profile update error:', err);
    return res.status(500).json({ error: 'Something went wrong. Your changes were not saved.' });
  }
});

module.exports = router;
