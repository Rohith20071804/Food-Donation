const express = require('express');
const prisma = require('../prisma');
const { authenticate, requireRole } = require('../middleware/auth');
const { getConfig, updateConfig } = require('../services/configService');
const { createNotification } = require('../services/notificationService');
const {
  sendNgoApprovalEmail,
  sendNgoRejectionEmail,
  sendNgoMoreInfoEmail,
} = require('../services/emailService');

const router = express.Router();
router.use(authenticate, requireRole('admin'));

// GET /api/admin/overview
router.get('/overview', async (_req, res) => {
  try {
    const [
      ngosWaitingForReview,
      totalDonors,
      totalNgos,
      totalRecipients,
      activeDonations,
      reportedIssues,
      pendingNgos,
      recentDonations,
      openReports,
      demoCount,
    ] = await Promise.all([
      prisma.ngoProfile.count({
        where: { verificationStatus: { in: ['submitted', 'under_review', 'more_info_needed'] } },
      }),
      prisma.user.count({ where: { role: 'donor' } }),
      prisma.user.count({ where: { role: 'ngo' } }),
      prisma.user.count({ where: { role: 'recipient' } }),
      prisma.donation.count({
        where: { isDraft: false, status: { in: ['Pending', 'Accepted', 'On the Way', 'Collected'] } },
      }),
      prisma.reportIssue.count({ where: { status: { in: ['Open', 'Under Review'] } } }),
      prisma.ngoProfile.findMany({
        where: { verificationStatus: { in: ['submitted', 'under_review', 'more_info_needed'] } },
        include: { user: { select: { createdAt: true, email: true, phone: true } } },
        orderBy: { user: { createdAt: 'desc' } },
      }),
      prisma.donation.findMany({
        where: { isDraft: false },
        take: 6,
        orderBy: { createdAt: 'desc' },
        include: {
          donor: { select: { fullName: true } },
          acceptedNgo: { select: { ngoProfile: { select: { ngoName: true } } } },
        },
      }),
      prisma.reportIssue.findMany({
        where: { status: { in: ['Open', 'Under Review'] } },
        take: 6,
        orderBy: { createdAt: 'desc' },
        include: { reportedBy: { select: { fullName: true, role: true } } },
      }),
      prisma.user.count({ where: { isDemo: true } }),
    ]);

    return res.json({
      summary: {
        ngosWaitingForReview,
        totalDonors,
        totalNgos,
        totalRecipients,
        activeDonations,
        reportedIssues,
      },
      hasDemoData: demoCount > 0,
      pendingNgos,
      recentDonations,
      openReports,
    });
  } catch (err) {
    console.error('Admin overview error:', err);
    return res.status(500).json({ error: 'Something went wrong on our side. Please try again soon.' });
  }
});

// GET /api/admin/ngos
router.get('/ngos', async (_req, res) => {
  try {
    const ngos = await prisma.ngoProfile.findMany({
      include: {
        user: { select: { id: true, email: true, phone: true, status: true, createdAt: true, isDemo: true } },
      },
      orderBy: { user: { createdAt: 'desc' } },
    });
    return res.json({ ngos });
  } catch (err) {
    console.error('Admin NGOs list error:', err);
    return res.status(500).json({ error: 'Something went wrong on our side. Please try again soon.' });
  }
});

// GET /api/admin/ngos/:id
router.get('/ngos/:id', async (req, res) => {
  try {
    const ngo = await prisma.ngoProfile.findUnique({
      where: { id: req.params.id },
      include: {
        user: { select: { id: true, email: true, phone: true, status: true, createdAt: true, isDemo: true } },
      },
    });
    if (!ngo) {
      return res.status(404).json({ error: 'NGO application not found.' });
    }
    return res.json({ ngo });
  } catch (err) {
    console.error('Admin NGO detail error:', err);
    return res.status(500).json({ error: 'Something went wrong on our side. Please try again soon.' });
  }
});

// POST /api/admin/ngos/:id/decision
router.post('/ngos/:id/decision', async (req, res) => {
  try {
    const { decision, checklist, internalNotes, reason } = req.body;
    const ngo = await prisma.ngoProfile.findUnique({
      where: { id: req.params.id },
      include: { user: true },
    });

    if (!ngo) {
      return res.status(404).json({ error: 'NGO application not found.' });
    }

    if ((decision === 'reject' || decision === 'more_info') && (!reason || !reason.trim())) {
      return res.status(400).json({ error: 'Please enter a reason. The NGO will see it.' });
    }

    const statusMap = {
      approve: 'approved',
      more_info: 'more_info_needed',
      reject: 'rejected',
      under_review: 'under_review',
    };

    const nextStatus = statusMap[decision];
    if (!nextStatus) {
      return res.status(400).json({ error: 'Invalid decision.' });
    }

    const updated = await prisma.ngoProfile.update({
      where: { id: ngo.id },
      data: {
        verificationStatus: nextStatus,
        adminChecklistJson: checklist ? JSON.stringify(checklist) : ngo.adminChecklistJson,
        internalNotes: internalNotes !== undefined ? internalNotes : ngo.internalNotes,
        decisionReason: reason ? reason.trim() : null,
        reviewedAt: new Date(),
      },
    });

    if (decision === 'approve') {
      await createNotification({
        userId: ngo.userId,
        title: 'Your NGO is verified on FoodBridge',
        message: 'Your NGO has been verified. You can now browse and accept food donations.',
      });
      await sendNgoApprovalEmail({
        toEmail: ngo.user.email,
        contactName: ngo.contactPersonName,
        ngoName: ngo.ngoName,
      });
    } else if (decision === 'reject') {
      await createNotification({
        userId: ngo.userId,
        title: 'Update on your FoodBridge NGO application',
        message: `We were not able to approve your NGO at this time. Reason: ${reason.trim()}`,
      });
      await sendNgoRejectionEmail({
        toEmail: ngo.user.email,
        contactName: ngo.contactPersonName,
        ngoName: ngo.ngoName,
        reason: reason.trim(),
      });
    } else if (decision === 'more_info') {
      await createNotification({
        userId: ngo.userId,
        title: 'We need a little more information',
        message: `Please add the details listed: ${reason.trim()}`,
      });
      await sendNgoMoreInfoEmail({
        toEmail: ngo.user.email,
        contactName: ngo.contactPersonName,
        ngoName: ngo.ngoName,
        items: reason.trim(),
      });
    }

    return res.json({
      message: 'The decision has been saved and the NGO has been notified.',
      ngo: updated,
    });
  } catch (err) {
    console.error('Admin NGO decision error:', err);
    return res.status(500).json({ error: 'Something went wrong. Your changes were not saved.' });
  }
});

// GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    const { search, role } = req.query;
    const where = {};
    if (role && role !== 'all') where.role = role;
    if (search && search.trim()) {
      const q = search.trim();
      where.OR = [
        { fullName: { contains: q } },
        { email: { contains: q } },
        { area: { contains: q } },
      ];
    }

    const users = await prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        role: true,
        email: true,
        fullName: true,
        phone: true,
        area: true,
        status: true,
        isDemo: true,
        createdAt: true,
        donorProfile: true,
        ngoProfile: true,
        recipientProfile: true,
      },
    });

    return res.json({ users });
  } catch (err) {
    console.error('Admin users error:', err);
    return res.status(500).json({ error: 'Something went wrong on our side. Please try again soon.' });
  }
});

// PATCH /api/admin/users/:id/status
router.patch('/users/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['active', 'paused'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status.' });
    }
    if (req.params.id === req.user.id) {
      return res.status(400).json({ error: 'You cannot suspend your own admin account.' });
    }

    await prisma.user.update({
      where: { id: req.params.id },
      data: { status },
    });

    return res.json({ message: 'Account status updated.' });
  } catch (err) {
    console.error('Admin user status error:', err);
    return res.status(500).json({ error: 'Something went wrong. Your changes were not saved.' });
  }
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', async (req, res) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ error: 'You cannot delete your own admin account.' });
    }
    await prisma.user.delete({ where: { id: req.params.id } });
    return res.json({ message: 'Account status updated.' });
  } catch (err) {
    console.error('Admin delete user error:', err);
    return res.status(500).json({ error: 'Something went wrong. Your changes were not saved.' });
  }
});

// GET /api/admin/donations
router.get('/donations', async (_req, res) => {
  try {
    const donations = await prisma.donation.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        donor: { select: { fullName: true, email: true } },
        acceptedNgo: { select: { ngoProfile: { select: { ngoName: true } } } },
      },
    });
    return res.json({ donations });
  } catch (err) {
    console.error('Admin donations error:', err);
    return res.status(500).json({ error: 'Something went wrong on our side. Please try again soon.' });
  }
});

// DELETE /api/admin/donations/:id
router.delete('/donations/:id', async (req, res) => {
  try {
    await prisma.donation.delete({ where: { id: req.params.id } });
    return res.json({ message: 'Listing removed.' });
  } catch (err) {
    console.error('Admin delete donation error:', err);
    return res.status(500).json({ error: 'Something went wrong. Your changes were not saved.' });
  }
});

// GET /api/admin/requests
router.get('/requests', async (_req, res) => {
  try {
    const requests = await prisma.recipientRequest.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        recipient: { select: { fullName: true, phone: true, area: true } },
        matchedNgo: { select: { ngoProfile: { select: { ngoName: true } } } },
      },
    });
    return res.json({ requests });
  } catch (err) {
    console.error('Admin requests error:', err);
    return res.status(500).json({ error: 'Something went wrong on our side. Please try again soon.' });
  }
});

// GET /api/admin/reports
router.get('/reports', async (_req, res) => {
  try {
    const reports = await prisma.reportIssue.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        reportedBy: { select: { fullName: true, role: true, email: true } },
        donation: { select: { code: true, foodName: true } },
      },
    });
    return res.json({ reports });
  } catch (err) {
    console.error('Admin reports error:', err);
    return res.status(500).json({ error: 'Something went wrong on our side. Please try again soon.' });
  }
});

// PATCH /api/admin/reports/:id
router.patch('/reports/:id', async (req, res) => {
  try {
    const { status, adminNotes } = req.body;
    const report = await prisma.reportIssue.update({
      where: { id: req.params.id },
      data: {
        status: status || undefined,
        adminNotes: adminNotes !== undefined ? adminNotes : undefined,
      },
    });
    return res.json({ message: 'Your changes have been saved.', report });
  } catch (err) {
    console.error('Admin update report error:', err);
    return res.status(500).json({ error: 'Something went wrong. Your changes were not saved.' });
  }
});

// GET /api/admin/messages
router.get('/messages', async (_req, res) => {
  try {
    const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' } });
    return res.json({ messages });
  } catch (err) {
    return res.status(500).json({ error: 'Something went wrong on our side. Please try again soon.' });
  }
});

// GET /api/admin/outbox
router.get('/outbox', async (_req, res) => {
  try {
    const emails = await prisma.emailOutbox.findMany({ orderBy: { createdAt: 'desc' }, take: 50 });
    return res.json({ emails });
  } catch (err) {
    return res.status(500).json({ error: 'Something went wrong on our side. Please try again soon.' });
  }
});

// GET /api/admin/config
router.get('/config', (_req, res) => {
  return res.json({ config: getConfig() });
});

// PATCH /api/admin/config
router.patch('/config', (req, res) => {
  try {
    const updated = updateConfig(req.body || {});
    return res.json({ message: 'Your changes have been saved.', config: updated });
  } catch (err) {
    return res.status(500).json({ error: 'Something went wrong. Your changes were not saved.' });
  }
});

// POST /api/admin/demo/wipe
router.post('/demo/wipe', async (_req, res) => {
  try {
    await prisma.donation.deleteMany({ where: { isDemo: true } });
    await prisma.recipientRequest.deleteMany({ where: { isDemo: true } });
    await prisma.user.deleteMany({
      where: {
        isDemo: true,
        role: { not: 'admin' },
      },
    });
    return res.json({ message: 'Demo data has been removed.' });
  } catch (err) {
    console.error('Demo wipe error:', err);
    return res.status(500).json({ error: 'Something went wrong. Your changes were not saved.' });
  }
});

module.exports = router;
