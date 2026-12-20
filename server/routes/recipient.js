const express = require('express');
const prisma = require('../prisma');
const { authenticate, requireRole } = require('../middleware/auth');
const { createNotification } = require('../services/notificationService');

const router = express.Router();
router.use(authenticate, requireRole('recipient'));

async function generateRequestCode() {
  const count = await prisma.recipientRequest.count();
  let num = 2001 + count;
  while (await prisma.recipientRequest.findUnique({ where: { code: `RQ-${num}` } })) {
    num += 1;
  }
  return `RQ-${num}`;
}

// GET /api/recipient/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const [requests, nearbyNgos] = await Promise.all([
      prisma.recipientRequest.findMany({
        where: { recipientId: req.user.id },
        orderBy: { createdAt: 'desc' },
        include: {
          matchedNgo: {
            select: { phone: true, ngoProfile: { select: { ngoName: true } } },
          },
        },
      }),
      prisma.ngoProfile.findMany({
        where: { verificationStatus: 'approved', user: { status: 'active' } },
        include: { user: { select: { phone: true } } },
      }),
    ]);

    return res.json({
      requests: requests.map((r) => ({
        ...r,
        ngoName: r.matchedNgo?.ngoProfile?.ngoName || null,
        ngoPhone: r.matchedNgo?.phone || null,
      })),
      nearbyNgos: nearbyNgos.map((n) => ({
        id: n.id,
        ngoName: n.ngoName,
        areasServed: n.areasServed,
        officeAddress: n.officeAddress,
        pickupCapacity: n.pickupCapacity,
        phone: n.user.phone,
      })),
    });
  } catch (err) {
    console.error('Recipient dashboard error:', err);
    return res.status(500).json({ error: 'Something went wrong on our side. Please try again soon.' });
  }
});

// GET /api/recipient/requests
router.get('/requests', async (req, res) => {
  try {
    const requests = await prisma.recipientRequest.findMany({
      where: { recipientId: req.user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        matchedNgo: {
          select: { phone: true, ngoProfile: { select: { ngoName: true } } },
        },
      },
    });

    return res.json({
      requests: requests.map((r) => ({
        ...r,
        ngoName: r.matchedNgo?.ngoProfile?.ngoName || null,
        ngoPhone: r.matchedNgo?.phone || null,
      })),
    });
  } catch (err) {
    console.error('Recipient requests error:', err);
    return res.status(500).json({ error: 'Something went wrong on our side. Please try again soon.' });
  }
});

// POST /api/recipient/requests
router.post('/requests', async (req, res) => {
  try {
    const { peopleCount, neededWhen, neededDate, area, pinCode, latitude, longitude, foodPreference, notes } = req.body;
    const count = Number(peopleCount);
    if (!count || count < 1) {
      return res.status(400).json({ error: 'Please enter the number of people.' });
    }
    if (!area || !area.trim()) {
      return res.status(400).json({ error: 'Please enter your address or area.' });
    }

    let targetDate = new Date();
    if (neededWhen === 'Tomorrow') {
      targetDate.setDate(targetDate.getDate() + 1);
    } else if (neededWhen === 'Other date' && neededDate) {
      targetDate = new Date(neededDate);
    }

    const code = await generateRequestCode();
    const request = await prisma.recipientRequest.create({
      data: {
        code,
        recipientId: req.user.id,
        peopleCount: count,
        neededWhen: neededWhen || 'Today',
        neededDate: targetDate,
        area: area.trim(),
        pinCode: (pinCode || req.user.pinCode || '').trim(),
        latitude: latitude !== undefined && latitude !== '' ? Number(latitude) : null,
        longitude: longitude !== undefined && longitude !== '' ? Number(longitude) : null,
        foodPreference: foodPreference ? foodPreference.trim() : null,
        notes: notes ? notes.trim() : null,
        status: 'Request Received',
      },
    });

    await createNotification({
      userId: req.user.id,
      title: `Request ${request.code} received`,
      message: 'Your request has been sent. An NGO will contact you soon.',
      relatedType: 'request',
      relatedId: request.id,
    });

    return res.status(201).json({
      message: 'Your request has been sent. An NGO will contact you soon.',
      request,
    });
  } catch (err) {
    console.error('Create recipient request error:', err);
    return res.status(500).json({ error: 'We could not send your request. Please try again.' });
  }
});

// GET /api/recipient/nearby-ngos
router.get('/nearby-ngos', async (_req, res) => {
  try {
    const ngos = await prisma.ngoProfile.findMany({
      where: { verificationStatus: 'approved', user: { status: 'active' } },
      include: { user: { select: { phone: true } } },
    });

    return res.json({
      ngos: ngos.map((n) => ({
        id: n.id,
        ngoName: n.ngoName,
        areasServed: n.areasServed,
        officeAddress: n.officeAddress,
        pickupCapacity: n.pickupCapacity,
        phone: n.user.phone,
      })),
    });
  } catch (err) {
    console.error('Nearby NGOs error:', err);
    return res.status(500).json({ error: 'Something went wrong on our side. Please try again soon.' });
  }
});

// GET /api/recipient/profile
router.get('/profile', (req, res) => {
  const { passwordHash, ...user } = req.user;
  return res.json({ user });
});

// PATCH /api/recipient/profile
router.patch('/profile', async (req, res) => {
  try {
    const { fullName, phone, area, pinCode, defaultPeopleCount, foodPreference, specialNeeds } = req.body;
    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        fullName: fullName ? fullName.trim() : req.user.fullName,
        phone: phone ? phone.trim() : req.user.phone,
        area: area !== undefined ? area.trim() : req.user.area,
        address: area !== undefined ? area.trim() : req.user.address,
        pinCode: pinCode !== undefined ? pinCode.trim() : req.user.pinCode,
        recipientProfile: {
          update: {
            defaultPeopleCount: defaultPeopleCount ? Number(defaultPeopleCount) : 1,
            foodPreference:
              foodPreference !== undefined ? foodPreference.trim() : req.user.recipientProfile?.foodPreference,
            specialNeeds:
              specialNeeds !== undefined ? specialNeeds.trim() : req.user.recipientProfile?.specialNeeds,
          },
        },
      },
      include: { recipientProfile: true },
    });
    const { passwordHash, ...safe } = updated;
    return res.json({ message: 'Your changes have been saved.', user: safe });
  } catch (err) {
    console.error('Recipient profile update error:', err);
    return res.status(500).json({ error: 'Something went wrong. Your changes were not saved.' });
  }
});

module.exports = router;
