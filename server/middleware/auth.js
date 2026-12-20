const jwt = require('jsonwebtoken');
const prisma = require('../prisma');

const JWT_SECRET = process.env.JWT_SECRET || 'foodbridge-dev-secret-change-in-production';

async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) {
      return res.status(401).json({ error: 'You have been logged out for safety. Please log in again.' });
    }

    const payload = jwt.verify(token, JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      include: {
        donorProfile: true,
        ngoProfile: true,
        recipientProfile: true,
      },
    });

    if (!user) {
      return res.status(401).json({ error: 'You have been logged out for safety. Please log in again.' });
    }

    if (user.status === 'paused') {
      return res.status(403).json({ error: 'Your account has been paused. Please contact support.' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'You have been logged out for safety. Please log in again.' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'You do not have permission to view this page.' });
    }
    next();
  };
}

module.exports = { authenticate, requireRole, JWT_SECRET };
