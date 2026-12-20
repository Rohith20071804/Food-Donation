const express = require('express');
const prisma = require('../prisma');
const { getConfig } = require('../services/configService');
const { isValidEmail } = require('../utils/validation');

const router = express.Router();

// GET /api/public/config
router.get('/config', (_req, res) => {
  return res.json({ config: getConfig() });
});

// POST /api/public/contact
router.post('/contact', async (req, res) => {
  try {
    const { name, email, phone, senderRole, subject, message } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Please enter your name.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Please write your message.' });
    }

    const saved = await prisma.contactMessage.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone ? phone.trim() : null,
        senderRole: senderRole || 'Other',
        subject: subject || 'General Question',
        message: message.trim(),
      },
    });

    return res.status(201).json({
      message: 'Thank you for contacting us. We have received your message and will reply soon.',
      contactMessage: saved,
    });
  } catch (err) {
    console.error('Contact error:', err);
    return res.status(500).json({ error: 'We could not send your message. Please try again.' });
  }
});

// GET /api/public/track/:code
router.get('/track/:code', async (req, res) => {
  try {
    const rawCode = (req.params.code || '').trim().toUpperCase();
    const donation = await prisma.donation.findFirst({
      where: {
        code: rawCode,
        isDraft: false,
      },
      include: {
        acceptedNgo: {
          include: { ngoProfile: true },
        },
      },
    });

    if (!donation) {
      return res.status(404).json({
        error: 'We could not find a donation with this ID. Please check the number and try again.',
      });
    }

    return res.json({
      donation: {
        id: donation.id,
        code: donation.code,
        foodName: donation.foodName,
        foodCategory: donation.foodCategory,
        foodType: donation.foodType,
        quantity: donation.quantity,
        unit: donation.unit,
        pickupArea: donation.pickupArea,
        pickupPin: donation.pickupPin,
        pickupWindowStart: donation.pickupWindowStart,
        pickupWindowEnd: donation.pickupWindowEnd,
        safeToEatUntil: donation.safeToEatUntil,
        status: donation.status,
        statusNote: donation.statusNote,
        listedAt: donation.listedAt,
        acceptedAt: donation.acceptedAt,
        onTheWayAt: donation.onTheWayAt,
        collectedAt: donation.collectedAt,
        deliveredAt: donation.deliveredAt,
        cancelledAt: donation.cancelledAt,
        expiredAt: donation.expiredAt,
        ngoName: donation.acceptedNgo?.ngoProfile?.ngoName || null,
      },
    });
  } catch (err) {
    console.error('Track error:', err);
    return res.status(500).json({ error: 'Something went wrong on our side. Please try again soon.' });
  }
});

module.exports = router;
