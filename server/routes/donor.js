const express = require('express');
const prisma = require('../prisma');
const { authenticate, requireRole } = require('../middleware/auth');
const { upload, handleUploadError } = require('../middleware/upload');
const { createNotification } = require('../services/notificationService');
const {
  sendDonationListedEmail,
  sendDonationInactiveEmail,
} = require('../services/emailService');

const router = express.Router();
router.use(authenticate, requireRole('donor'));

async function generateDonationCode() {
  const count = await prisma.donation.count();
  let num = 1001 + count;
  while (await prisma.donation.findUnique({ where: { code: `FB-${num}` } })) {
    num += 1;
  }
  return `FB-${num}`;
}

// GET /api/donor/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const donorId = req.user.id;
    const all = await prisma.donation.findMany({
      where: { donorId, isDraft: false },
      orderBy: { createdAt: 'desc' },
      include: {
        acceptedNgo: { include: { ngoProfile: true } },
      },
    });

    const activeStatuses = new Set(['Pending', 'Accepted', 'On the Way', 'Collected']);
    const activeDonations = all.filter((d) => activeStatuses.has(d.status)).length;
    const completedDonations = all.filter((d) => d.status === 'Delivered').length;
    const waitingForNgo = all.filter((d) => d.status === 'Pending').length;
    const totalDonations = all.length;

    return res.json({
      summary: {
        activeDonations,
        completedDonations,
        waitingForNgo,
        totalDonations,
      },
      recentDonations: all.slice(0, 6).map((d) => ({
        id: d.id,
        code: d.code,
        foodName: d.foodName,
        quantity: d.quantity,
        unit: d.unit,
        pickupWindowStart: d.pickupWindowStart,
        pickupWindowEnd: d.pickupWindowEnd,
        status: d.status,
        ngoName: d.acceptedNgo?.ngoProfile?.ngoName || null,
      })),
    });
  } catch (err) {
    console.error('Donor dashboard error:', err);
    return res.status(500).json({ error: 'We could not load your donations. Please refresh the page.' });
  }
});

// GET /api/donor/donations
router.get('/donations', async (req, res) => {
  try {
    const donations = await prisma.donation.findMany({
      where: { donorId: req.user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        acceptedNgo: { include: { ngoProfile: true } },
      },
    });

    return res.json({
      donations: donations.map((d) => ({
        ...d,
        ngoName: d.acceptedNgo?.ngoProfile?.ngoName || null,
        ngoPhone: d.acceptedNgo ? d.acceptedNgo.phone : null,
      })),
    });
  } catch (err) {
    console.error('Donor list error:', err);
    return res.status(500).json({ error: 'We could not load your donations. Please refresh the page.' });
  }
});

// POST /api/donor/donations
router.post('/donations', upload.single('photo'), handleUploadError, async (req, res) => {
  try {
    const {
      foodName,
      foodCategory,
      foodType,
      quantity,
      unit,
      preparedAt,
      safeToEatUntil,
      storageCondition,
      allergens,
      pickupAddress,
      pickupArea,
      pickupPin,
      latitude,
      longitude,
      pickupWindowStart,
      pickupWindowEnd,
      contactPerson,
      contactPhone,
      packaging,
      specialInstructions,
      safetyChecklistConfirmed,
      isDraft,
    } = req.body;

    const draftMode = isDraft === 'true' || isDraft === true;
    const checklistOk = safetyChecklistConfirmed === 'true' || safetyChecklistConfirmed === true;

    if (!checklistOk) {
      return res.status(400).json({ error: 'Please confirm the food safety checklist to continue.' });
    }
    if (!foodName || !foodName.trim()) {
      return res.status(400).json({ error: 'Please enter the name of the food.' });
    }
    if (!quantity || !String(quantity).trim()) {
      return res.status(400).json({ error: 'Please enter the quantity.' });
    }
    if (!safeToEatUntil) {
      return res.status(400).json({ error: 'Please tell us until when the food is safe to eat.' });
    }
    if (!pickupAddress || !pickupAddress.trim()) {
      return res.status(400).json({ error: 'Please add a pickup address.' });
    }

    const prepDate = preparedAt ? new Date(preparedAt) : new Date();
    const safeDate = new Date(safeToEatUntil);
    const winStart = pickupWindowStart ? new Date(pickupWindowStart) : new Date();
    const winEnd = pickupWindowEnd ? new Date(pickupWindowEnd) : winStart;

    if (Number.isNaN(safeDate.getTime()) || Number.isNaN(winEnd.getTime())) {
      return res.status(400).json({ error: 'Please tell us until when the food is safe to eat.' });
    }

    if (winStart >= safeDate || winEnd > safeDate) {
      return res.status(400).json({ error: "The pickup time must be before the food's safe-to-eat time." });
    }

    const code = await generateDonationCode();
    const photoPath = req.file ? `/uploads/${req.file.filename}` : null;

    const donation = await prisma.donation.create({
      data: {
        code,
        donorId: req.user.id,
        foodName: foodName.trim(),
        foodCategory: foodCategory || 'Cooked Meals',
        foodType: foodType || 'Vegetarian',
        quantity: String(quantity).trim(),
        unit: unit || 'Meals',
        preparedAt: prepDate,
        safeToEatUntil: safeDate,
        storageCondition: storageCondition || 'Room temperature',
        allergens: allergens || '',
        photoPath,
        pickupAddress: pickupAddress.trim(),
        pickupArea: (pickupArea || req.user.area || '').trim(),
        pickupPin: (pickupPin || req.user.pinCode || '').trim(),
        latitude: latitude !== undefined && latitude !== '' ? Number(latitude) : null,
        longitude: longitude !== undefined && longitude !== '' ? Number(longitude) : null,
        pickupWindowStart: winStart,
        pickupWindowEnd: winEnd,
        contactPerson: (contactPerson || req.user.fullName).trim(),
        contactPhone: (contactPhone || req.user.phone).trim(),
        packaging: (packaging || 'Sealed containers').trim(),
        specialInstructions: specialInstructions ? specialInstructions.trim() : null,
        safetyChecklistConfirmed: checklistOk,
        isDraft: draftMode,
        status: 'Pending',
      },
    });

    if (draftMode) {
      return res.status(201).json({
        message: 'Your draft has been saved. You can finish it later.',
        donation,
      });
    }

    await createNotification({
      userId: req.user.id,
      title: `Donation ${donation.code} listed`,
      message: `Your donation is listed. Thank you for sharing food, ${req.user.fullName}. Your donation of ${donation.foodName}, ${donation.quantity} ${donation.unit} is now visible to verified NGOs near you. Donation ID: ${donation.code}.`,
      relatedType: 'donation',
      relatedId: donation.id,
    });

    await sendDonationListedEmail({
      toEmail: req.user.email,
      donorName: req.user.fullName,
      foodName: donation.foodName,
      quantity: donation.quantity,
      unit: donation.unit,
      code: donation.code,
    });

    return res.status(201).json({
      message: 'Thank you! Your donation has been listed. We will notify you when an NGO accepts it.',
      donation,
    });
  } catch (err) {
    console.error('Create donation error:', err);
    return res.status(500).json({ error: 'We could not submit your donation. Please try again.' });
  }
});

// PATCH /api/donor/donations/:id
router.patch('/donations/:id', async (req, res) => {
  try {
    const existing = await prisma.donation.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.donorId !== req.user.id) {
      return res.status(404).json({ error: 'We could not find this donation. It may have been removed.' });
    }
    if (!['Pending'].includes(existing.status) && !existing.isDraft) {
      return res.status(400).json({ error: 'Only pending or draft donations can be edited.' });
    }

    const {
      foodName,
      quantity,
      unit,
      pickupAddress,
      pickupArea,
      specialInstructions,
      packaging,
      isDraft,
    } = req.body;

    const updated = await prisma.donation.update({
      where: { id: existing.id },
      data: {
        foodName: foodName ? foodName.trim() : existing.foodName,
        quantity: quantity ? String(quantity).trim() : existing.quantity,
        unit: unit || existing.unit,
        pickupAddress: pickupAddress ? pickupAddress.trim() : existing.pickupAddress,
        pickupArea: pickupArea !== undefined ? pickupArea.trim() : existing.pickupArea,
        specialInstructions:
          specialInstructions !== undefined ? specialInstructions.trim() : existing.specialInstructions,
        packaging: packaging ? packaging.trim() : existing.packaging,
        isDraft: isDraft !== undefined ? Boolean(isDraft) : existing.isDraft,
      },
    });

    return res.json({
      message: 'Your donation has been updated.',
      donation: updated,
    });
  } catch (err) {
    console.error('Update donation error:', err);
    return res.status(500).json({ error: 'We could not submit your donation. Please try again.' });
  }
});

// POST /api/donor/donations/:id/cancel
router.post('/donations/:id/cancel', async (req, res) => {
  try {
    const existing = await prisma.donation.findUnique({
      where: { id: req.params.id },
      include: { acceptedNgo: true },
    });

    if (!existing || existing.donorId !== req.user.id) {
      return res.status(404).json({ error: 'We could not find this donation. It may have been removed.' });
    }

    if (['Collected', 'Delivered', 'Cancelled', 'Expired'].includes(existing.status)) {
      return res.status(400).json({ error: 'This donation can no longer be cancelled.' });
    }

    const updated = await prisma.donation.update({
      where: { id: existing.id },
      data: {
        status: 'Cancelled',
        cancelledAt: new Date(),
        statusNote: req.body.reason || 'Cancelled by donor',
      },
    });

    await createNotification({
      userId: req.user.id,
      title: `Donation ${existing.code} cancelled`,
      message: `Your donation is no longer active. Your donation ${existing.code} was cancelled.`,
      relatedType: 'donation',
      relatedId: existing.id,
    });

    if (existing.acceptedNgoId) {
      await createNotification({
        userId: existing.acceptedNgoId,
        title: `Donation ${existing.code} cancelled`,
        message: `Donation ${existing.code} (${existing.foodName}) has been cancelled by the donor.`,
        relatedType: 'donation',
        relatedId: existing.id,
      });
    }

    await sendDonationInactiveEmail({
      toEmail: req.user.email,
      code: existing.code,
      reasonType: 'cancelled',
    });

    return res.json({
      message: 'This donation has been cancelled by the donor.',
      donation: updated,
    });
  } catch (err) {
    console.error('Cancel donation error:', err);
    return res.status(500).json({ error: 'Something went wrong. Please try again in a few minutes.' });
  }
});

// GET /api/donor/profile
router.get('/profile', (req, res) => {
  const { passwordHash, ...user } = req.user;
  return res.json({ user });
});

// PATCH /api/donor/profile
router.patch('/profile', async (req, res) => {
  try {
    const { fullName, phone, address, area, pinCode, donorType, organizationName } = req.body;
    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        fullName: fullName ? fullName.trim() : req.user.fullName,
        phone: phone ? phone.trim() : req.user.phone,
        address: address !== undefined ? address.trim() : req.user.address,
        area: area !== undefined ? area.trim() : req.user.area,
        pinCode: pinCode !== undefined ? pinCode.trim() : req.user.pinCode,
        donorProfile: {
          update: {
            donorType: donorType || req.user.donorProfile?.donorType || 'Individual',
            organizationName:
              organizationName !== undefined ? organizationName.trim() : req.user.donorProfile?.organizationName,
          },
        },
      },
      include: { donorProfile: true },
    });

    const { passwordHash, ...safe } = updated;
    return res.json({ message: 'Your changes have been saved.', user: safe });
  } catch (err) {
    console.error('Donor profile update error:', err);
    return res.status(500).json({ error: 'Something went wrong. Your changes were not saved.' });
  }
});

module.exports = router;
