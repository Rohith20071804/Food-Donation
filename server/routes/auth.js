const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const rateLimit = require('express-rate-limit');
const prisma = require('../prisma');
const { authenticate, JWT_SECRET } = require('../middleware/auth');
const { upload, handleUploadError } = require('../middleware/upload');
const { sendEmail } = require('../services/emailService');
const { createNotification } = require('../services/notificationService');
const {
  isValidEmail,
  isValidPhone,
  isValidPassword,
  sanitizeUser,
} = require('../utils/validation');

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      error: 'Too many attempts. Please wait a few minutes and try again.',
    });
  },
});

function signToken(user, keepLoggedIn = false) {
  return jwt.sign(
    { userId: user.id, role: user.role },
    JWT_SECRET,
    { expiresIn: keepLoggedIn ? '30d' : '24h' }
  );
}

// POST /api/auth/register/donor
router.post('/register/donor', async (req, res) => {
  try {
    const {
      donorType,
      fullName,
      organizationName,
      email,
      phone,
      password,
      confirmPassword,
      address,
      area,
      pinCode,
      agreeTerms,
      agreeFoodSafety,
    } = req.body;

    if (!fullName || !fullName.trim()) {
      return res.status(400).json({ error: 'Please enter your full name.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (!isValidPhone(phone)) {
      return res.status(400).json({ error: 'Please enter a valid mobile number.' });
    }
    if (!password || password.length < 8) {
      return res.status(400).json({ error: 'Your password must have at least 8 characters.' });
    }
    if (!isValidPassword(password)) {
      return res.status(400).json({ error: 'Use at least 8 characters with letters and numbers.' });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match. Please try again.' });
    }
    if (!agreeTerms || !agreeFoodSafety) {
      return res.status(400).json({ error: 'Please accept the Terms and Conditions to continue.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return res.status(409).json({ error: 'This email is already registered. Try logging in instead.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        role: 'donor',
        email: normalizedEmail,
        passwordHash,
        fullName: fullName.trim(),
        phone: phone.trim(),
        address: (address || '').trim(),
        area: (area || '').trim(),
        pinCode: (pinCode || '').trim(),
        status: 'active',
        donorProfile: {
          create: {
            donorType: donorType || 'Individual',
            organizationName: organizationName ? organizationName.trim() : null,
          },
        },
      },
      include: { donorProfile: true },
    });

    await createNotification({
      userId: user.id,
      title: 'Welcome to FoodBridge!',
      message: 'Welcome to FoodBridge! Your donor account is ready. You can now add your first donation.',
    });

    const token = signToken(user, false);
    return res.status(201).json({
      message: 'Welcome to FoodBridge! Your donor account is ready. You can now add your first donation.',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    console.error('Donor register error:', err);
    return res.status(500).json({ error: 'Something went wrong. Please try again in a few minutes.' });
  }
});

// POST /api/auth/register/ngo
router.post(
  '/register/ngo',
  upload.fields([
    { name: 'certFile', maxCount: 1 },
    { name: 'idFile', maxCount: 1 },
  ]),
  handleUploadError,
  async (req, res) => {
    try {
      const {
        ngoName,
        registrationNumber,
        orgType,
        yearEstablished,
        contactPersonName,
        email,
        phone,
        officeAddress,
        areasServed,
        pickupCapacity,
        password,
        confirmPassword,
        confirmTrue,
        agreeTerms,
        agreeFoodSafety,
      } = req.body;

      if (!ngoName || !ngoName.trim()) {
        return res.status(400).json({ error: "Please enter your NGO's official name." });
      }
      if (!registrationNumber || !registrationNumber.trim()) {
        return res.status(400).json({ error: 'Please enter your registration number.' });
      }
      if (!isValidEmail(email)) {
        return res.status(400).json({ error: 'Please enter a valid email address.' });
      }
      if (!isValidPhone(phone)) {
        return res.status(400).json({ error: 'Please enter a valid mobile number.' });
      }

      const certFile = req.files?.certFile?.[0];
      const idFile = req.files?.idFile?.[0];
      if (!certFile) {
        return res.status(400).json({ error: 'Please upload your registration certificate.' });
      }

      if (!password || password.length < 8) {
        return res.status(400).json({ error: 'Your password must have at least 8 characters.' });
      }
      if (!isValidPassword(password)) {
        return res.status(400).json({ error: 'Use at least 8 characters with letters and numbers.' });
      }
      if (password !== confirmPassword) {
        return res.status(400).json({ error: 'Passwords do not match. Please try again.' });
      }
      if (confirmTrue !== 'true' && confirmTrue !== true) {
        return res.status(400).json({ error: 'Please confirm that your details are true.' });
      }
      if ((agreeTerms !== 'true' && agreeTerms !== true) || (agreeFoodSafety !== 'true' && agreeFoodSafety !== true)) {
        return res.status(400).json({ error: 'Please accept the Terms and Conditions to continue.' });
      }

      const normalizedEmail = email.trim().toLowerCase();
      const existingEmail = await prisma.user.findUnique({ where: { email: normalizedEmail } });
      if (existingEmail) {
        return res.status(409).json({ error: 'This email is already registered. Try logging in instead.' });
      }

      const existingReg = await prisma.ngoProfile.findUnique({
        where: { registrationNumber: registrationNumber.trim() },
      });
      if (existingReg) {
        return res.status(409).json({
          error: 'This registration number is already in use. Please contact us if this is a mistake.',
        });
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const user = await prisma.user.create({
        data: {
          role: 'ngo',
          email: normalizedEmail,
          passwordHash,
          fullName: (contactPersonName || ngoName).trim(),
          phone: phone.trim(),
          address: (officeAddress || '').trim(),
          area: (areasServed || '').trim(),
          status: 'active',
          ngoProfile: {
            create: {
              ngoName: ngoName.trim(),
              registrationNumber: registrationNumber.trim(),
              orgType: orgType || 'Trust',
              yearEstablished: (yearEstablished || '').trim(),
              contactPersonName: (contactPersonName || ngoName).trim(),
              officeAddress: (officeAddress || '').trim(),
              areasServed: (areasServed || '').trim(),
              pickupCapacity: pickupCapacity ? pickupCapacity.trim() : null,
              certFilePath: `/uploads/${certFile.filename}`,
              idFilePath: idFile ? `/uploads/${idFile.filename}` : null,
              verificationStatus: 'submitted',
            },
          },
        },
        include: { ngoProfile: true },
      });

      await createNotification({
        userId: user.id,
        title: 'NGO Application Submitted',
        message: 'Thank you! Your NGO details have been submitted. Our team is reviewing them. We will email you with the result.',
      });

      const token = signToken(user, false);
      return res.status(201).json({
        message: 'Thank you! Your NGO details have been submitted. Our team is reviewing them. We will email you with the result.',
        token,
        user: sanitizeUser(user),
      });
    } catch (err) {
      console.error('NGO register error:', err);
      return res.status(500).json({ error: 'Something went wrong. Please try again in a few minutes.' });
    }
  }
);

// POST /api/auth/register/recipient
router.post('/register/recipient', async (req, res) => {
  try {
    const {
      fullName,
      phone,
      email,
      area,
      pinCode,
      defaultPeopleCount,
      foodPreference,
      specialNeeds,
      password,
      confirmPassword,
      agreeTerms,
    } = req.body;

    if (!fullName || !fullName.trim()) {
      return res.status(400).json({ error: 'Please enter your name.' });
    }
    if (!phone || !isValidPhone(phone)) {
      return res.status(400).json({ error: 'Please enter a mobile number so we can reach you.' });
    }
    if (!area || !area.trim()) {
      return res.status(400).json({ error: 'Please enter your address or area.' });
    }
    const peopleNum = Number(defaultPeopleCount);
    if (!peopleNum || peopleNum < 1) {
      return res.status(400).json({ error: 'Please enter the number of people.' });
    }

    const normalizedEmail = email && email.trim()
      ? email.trim().toLowerCase()
      : `recipient-${Date.now()}-${Math.floor(Math.random() * 1000)}@recipient.local`;

    if (email && email.trim() && !isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (!password || password.length < 8) {
      return res.status(400).json({ error: 'Your password must have at least 8 characters.' });
    }
    if (!isValidPassword(password)) {
      return res.status(400).json({ error: 'Use at least 8 characters with letters and numbers.' });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match. Please try again.' });
    }
    if (!agreeTerms) {
      return res.status(400).json({ error: 'Please accept the Terms and Conditions to continue.' });
    }

    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return res.status(409).json({ error: 'This email is already registered. Try logging in instead.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        role: 'recipient',
        email: normalizedEmail,
        passwordHash,
        fullName: fullName.trim(),
        phone: phone.trim(),
        address: area.trim(),
        area: area.trim(),
        pinCode: (pinCode || '').trim(),
        status: 'active',
        recipientProfile: {
          create: {
            defaultPeopleCount: peopleNum,
            foodPreference: foodPreference ? foodPreference.trim() : null,
            specialNeeds: specialNeeds ? specialNeeds.trim() : null,
          },
        },
      },
      include: { recipientProfile: true },
    });

    const token = signToken(user, false);
    return res.status(201).json({
      message: 'Your account has been created. You can now request food support.',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    console.error('Recipient register error:', err);
    return res.status(500).json({ error: 'Please try again. If the problem continues, contact us.' });
  }
});

// POST /api/auth/login
router.post('/login', loginLimiter, async (req, res) => {
  try {
    const { role, email, password, adminCode, keepLoggedIn } = req.body;

    if (!email || !email.trim()) {
      return res.status(400).json({ error: 'Please enter your email address.' });
    }
    if (!password) {
      return res.status(400).json({ error: 'Please enter your password.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: {
        donorProfile: true,
        ngoProfile: true,
        recipientProfile: true,
      },
    });

    if (!user) {
      return res.status(401).json({ error: 'Email or password is incorrect. Please try again.' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Email or password is incorrect. Please try again.' });
    }

    if (role && user.role !== role) {
      const roleLabels = { donor: 'Donor', ngo: 'NGO', recipient: 'Recipient', admin: 'Administrator' };
      return res.status(400).json({
        error: `This email belongs to a ${roleLabels[user.role] || user.role} account. Please select "${roleLabels[user.role] || user.role}" in the "I am a" dropdown.`,
      });
    }

    if (user.role === 'admin') {
      const expectedCode = process.env.ADMIN_ACCESS_CODE || 'FB-ADMIN-2026';
      if (!adminCode || adminCode.trim() !== expectedCode) {
        return res.status(403).json({ error: 'Invalid administrator access code.' });
      }
    }

    if (user.status === 'pending') {
      return res.status(403).json({
        error: 'Your account is waiting for approval. We will email you once it is reviewed.',
      });
    }

    if (user.status === 'paused') {
      return res.status(403).json({
        error: 'Your account has been paused. Please contact support.',
      });
    }

    const token = signToken(user, Boolean(keepLoggedIn));
    const displayName = user.ngoProfile?.ngoName || user.fullName;

    return res.json({
      message: `Welcome back, ${displayName}!`,
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Something went wrong. Please try again in a few minutes.' });
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (user) {
      const token = crypto.randomBytes(24).toString('hex');
      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          token,
          expiresAt: new Date(Date.now() + 60 * 60 * 1000),
        },
      });
      await sendEmail({
        toEmail: user.email,
        subject: 'Reset your FoodBridge password',
        templateKey: 'password_reset',
        body: `Hello ${user.fullName},\n\nUse this link to reset your FoodBridge password: http://localhost:5173/login?reset=${token}\n\nIf you did not request this, you can safely ignore this email.`,
      });
    }

    return res.json({
      message: 'If this email is registered, a reset link has been sent. Please check your inbox.',
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    return res.status(500).json({ error: 'Something went wrong. Please try again in a few minutes.' });
  }
});

// GET /api/auth/me
router.get('/me', authenticate, async (req, res) => {
  return res.json({ user: sanitizeUser(req.user) });
});

module.exports = router;
