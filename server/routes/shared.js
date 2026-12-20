const express = require('express');
const prisma = require('../prisma');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

// GET /api/donations/:id (role-aware contact privacy)
router.get('/donations/:id', async (req, res) => {
  try {
    const donation = await prisma.donation.findUnique({
      where: { id: req.params.id },
      include: {
        donor: {
          select: {
            id: true,
            fullName: true,
            phone: true,
            donorProfile: { select: { donorType: true, organizationName: true } },
          },
        },
        acceptedNgo: {
          select: {
            id: true,
            fullName: true,
            phone: true,
            ngoProfile: { select: { ngoName: true } },
          },
        },
      },
    });

    if (!donation) {
      return res.status(404).json({ error: 'We could not find this donation. It may have been removed.' });
    }

    const user = req.user;
    const isAdmin = user.role === 'admin';
    const isOwnerDonor = user.role === 'donor' && donation.donorId === user.id;
    const isAcceptingNgo = user.role === 'ngo' && donation.acceptedNgoId === user.id;

    const showDonorContact = isAdmin || isOwnerDonor || isAcceptingNgo;
    const showNgoContact = isAdmin || isAcceptingNgo || (isOwnerDonor && Boolean(donation.acceptedNgoId));

    return res.json({
      donation: {
        id: donation.id,
        code: donation.code,
        donorId: donation.donorId,
        acceptedNgoId: donation.acceptedNgoId,
        foodName: donation.foodName,
        foodCategory: donation.foodCategory,
        foodType: donation.foodType,
        quantity: donation.quantity,
        unit: donation.unit,
        preparedAt: donation.preparedAt,
        safeToEatUntil: donation.safeToEatUntil,
        storageCondition: donation.storageCondition,
        allergens: donation.allergens,
        photoPath: donation.photoPath,
        pickupAddress: showDonorContact ? donation.pickupAddress : donation.pickupArea,
        pickupArea: donation.pickupArea,
        pickupPin: donation.pickupPin,
        latitude: showDonorContact ? donation.latitude : null,
        longitude: showDonorContact ? donation.longitude : null,
        pickupWindowStart: donation.pickupWindowStart,
        pickupWindowEnd: donation.pickupWindowEnd,
        packaging: donation.packaging,
        specialInstructions: donation.specialInstructions,
        status: donation.status,
        statusNote: donation.statusNote,
        isDraft: donation.isDraft,
        listedAt: donation.listedAt,
        acceptedAt: donation.acceptedAt,
        onTheWayAt: donation.onTheWayAt,
        collectedAt: donation.collectedAt,
        deliveredAt: donation.deliveredAt,
        cancelledAt: donation.cancelledAt,
        expiredAt: donation.expiredAt,
        donorName: showDonorContact ? donation.donor.fullName : 'Verified Donor',
        donorContactPerson: showDonorContact ? donation.contactPerson : null,
        donorPhone: showDonorContact ? donation.contactPhone : null,
        ngoName: donation.acceptedNgo?.ngoProfile?.ngoName || null,
        ngoPhone: showNgoContact ? donation.acceptedNgo?.phone || null : null,
      },
    });
  } catch (err) {
    console.error('Get donation detail error:', err);
    return res.status(500).json({ error: 'Something went wrong on our side. Please try again soon.' });
  }
});

// GET /api/notifications
router.get('/notifications', async (req, res) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });
    return res.json({ notifications });
  } catch (err) {
    return res.status(500).json({ error: 'Something went wrong on our side. Please try again soon.' });
  }
});

// POST /api/notifications/read-all
router.post('/notifications/read-all', async (req, res) => {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.user.id, isRead: false },
      data: { isRead: true },
    });
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: 'Something went wrong on our side. Please try again soon.' });
  }
});

// POST /api/reports
router.post('/reports', async (req, res) => {
  try {
    const { donationId, type, description } = req.body;
    if (!description || !description.trim()) {
      return res.status(400).json({ error: 'Please describe the issue.' });
    }
    const count = await prisma.reportIssue.count();
    const code = `RP-${3001 + count}`;

    const report = await prisma.reportIssue.create({
      data: {
        code,
        reportedById: req.user.id,
        donationId: donationId || null,
        type: type || 'Food Safety Concern',
        description: description.trim(),
      },
    });

    return res.status(201).json({
      message: 'Thank you. Your report has been submitted to our team.',
      report,
    });
  } catch (err) {
    console.error('Create report error:', err);
    return res.status(500).json({ error: 'Something went wrong on our side. Please try again soon.' });
  }
});

module.exports = router;
