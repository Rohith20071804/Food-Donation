const express = require('express');
const prisma = require('../prisma');

const router = express.Router();

const COMPOST_HUBS = [
  {
    id: 'hub-1',
    name: 'GreenEarth Community Compost Hub',
    area: 'Indiranagar',
    hours: '7:00 AM – 7:00 PM',
    accepts: 'Fruit & vegetable scraps, stale bread, cooked rice/grains, coffee grounds',
    output: 'Organic garden compost for urban farms',
  },
  {
    id: 'hub-2',
    name: 'Koramangala Bio-Gas & Soil Center',
    area: 'Koramangala',
    hours: '8:00 AM – 8:00 PM',
    accepts: 'Spoiled cooked meals, dairy waste, bulk catering leftovers',
    output: 'Clean bio-gas & nutrient-rich fertilizer',
  },
  {
    id: 'hub-3',
    name: 'Malleshwaram Zero-Waste Pit',
    area: 'Malleshwaram',
    hours: '6:30 AM – 6:30 PM',
    accepts: 'Vegetable peels, spoiled produce, dry leaves & bakery waste',
    output: 'Community park mulch & soil conditioner',
  },
];

// GET /api/composting
router.get('/', async (_req, res) => {
  try {
    const [requests, agg, expiredDonations] = await Promise.all([
      prisma.compostRequest.findMany({
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
      prisma.compostRequest.aggregate({
        _sum: { weightKg: true },
        _count: { id: true },
      }),
      prisma.donation.findMany({
        where: { status: 'Expired' },
        select: { id: true, code: true, foodName: true, quantity: true, unit: true, pickupArea: true },
        take: 5,
      }),
    ]);

    res.json({
      hubs: COMPOST_HUBS,
      requests,
      expiredSuggestions: expiredDonations,
      stats: {
        totalBatches: agg._count.id || 0,
        totalKgDiverted: Number((agg._sum.weightKg || 0).toFixed(1)),
      },
    });
  } catch (err) {
    console.error('Composting fetch error:', err);
    res.status(500).json({ error: 'Could not load composting data.' });
  }
});

// POST /api/composting
router.post('/', async (req, res) => {
  try {
    const {
      foodDescription = '',
      weightKg,
      area = '',
      method = 'Drop-off at Composting Hub',
      contactName = '',
      contactPhone = '',
    } = req.body || {};

    if (!foodDescription.trim()) {
      return res.status(400).json({ error: 'Please describe the food scraps or spoiled food.' });
    }
    const kg = Number(weightKg);
    if (!kg || kg <= 0) {
      return res.status(400).json({ error: 'Please enter a valid estimated weight in kg.' });
    }
    if (!area.trim()) {
      return res.status(400).json({ error: 'Please enter your area or neighbourhood.' });
    }
    if (!contactName.trim() || !contactPhone.trim()) {
      return res.status(400).json({ error: 'Please provide a contact name and phone number.' });
    }

    const count = await prisma.compostRequest.count();
    const batchCode = `COMP-${1001 + count}`;

    const created = await prisma.compostRequest.create({
      data: {
        batchCode,
        foodDescription: foodDescription.trim(),
        weightKg: kg,
        area: area.trim(),
        method,
        contactName: contactName.trim(),
        contactPhone: contactPhone.trim(),
        status: method.includes('Pickup') ? 'Pickup Scheduled' : 'Ready for Drop-off',
      },
    });

    res.status(201).json({
      message: `Composting batch ${created.batchCode} logged (${created.weightKg} kg diverted from landfill).`,
      request: created,
    });
  } catch (err) {
    console.error('Composting create error:', err);
    res.status(500).json({ error: 'Could not submit composting request.' });
  }
});

module.exports = router;
