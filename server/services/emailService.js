const prisma = require('../prisma');
const { getConfig } = require('./configService');

/**
 * Mock email service that logs to console and persists to the EmailOutbox table.
 * Swap sendEmail() implementation for SendGrid/SES/Nodemailer in production.
 */
async function sendEmail({ toEmail, subject, body, templateKey = 'general' }) {
  if (!toEmail) return null;

  console.log(`\n[MockEmail] To: ${toEmail}\nSubject: ${subject}\n${body}\n---`);

  return prisma.emailOutbox.create({
    data: {
      toEmail,
      subject,
      body,
      templateKey,
      status: 'sent_mock',
    },
  });
}

async function sendNgoApprovalEmail({ toEmail, contactName, ngoName }) {
  return sendEmail({
    toEmail,
    subject: 'Your NGO is verified on FoodBridge',
    templateKey: 'ngo_approval',
    body: `Dear ${contactName},

Good news! Your organization, ${ngoName}, has been verified on FoodBridge.

You can now log in to browse and accept food donations in your area. Please keep your contact details updated and follow the food safety guidelines when collecting and distributing food.

Thank you for the work you do for your community.

Warm regards,
The FoodBridge Team`,
  });
}

async function sendNgoRejectionEmail({ toEmail, contactName, ngoName, reason }) {
  const config = getConfig();
  return sendEmail({
    toEmail,
    subject: 'Update on your FoodBridge NGO application',
    templateKey: 'ngo_rejection',
    body: `Dear ${contactName},

Thank you for applying to join FoodBridge. After reviewing your application for ${ngoName}, we are not able to approve it at this time.

Reason: ${reason}

If you believe this is a mistake, or if you can provide more information, you may update your details and apply again, or write to us at ${config.supportEmail}.

We appreciate your interest in working with us.

Regards,
The FoodBridge Team`,
  });
}

async function sendNgoMoreInfoEmail({ toEmail, contactName, ngoName, items }) {
  return sendEmail({
    toEmail,
    subject: 'We need a little more information',
    templateKey: 'ngo_more_info',
    body: `Dear ${contactName},

Thank you for applying to FoodBridge. To complete the review of ${ngoName}, we need the following:

${items}

Please log in and upload or update these details. Once we have them, we will continue your review.

Regards,
The FoodBridge Team`,
  });
}

async function sendDonationListedEmail({ toEmail, donorName, foodName, quantity, unit, code }) {
  return sendEmail({
    toEmail,
    subject: `Your donation ${code} is listed on FoodBridge`,
    templateKey: 'donation_listed',
    body: `Your donation is listed. Thank you for sharing food, ${donorName}. Your donation of ${foodName}, ${quantity} ${unit} is now visible to verified NGOs near you. We will tell you as soon as one accepts it. Donation ID: ${code}.`,
  });
}

async function sendDonationAcceptedDonorEmail({ toEmail, ngoName, foodName, startTime, endTime, ngoPhone }) {
  return sendEmail({
    toEmail,
    subject: 'An NGO has accepted your donation on FoodBridge',
    templateKey: 'donation_accepted_donor',
    body: `An NGO has accepted your donation. ${ngoName} will collect your donation of ${foodName} between ${startTime} and ${endTime}. Please keep the food ready and stored safely. Contact: ${ngoPhone}.`,
  });
}

async function sendDonationAcceptedNgoEmail({ toEmail, foodName, quantity, unit, address, startTime, endTime, safeToEatTime }) {
  return sendEmail({
    toEmail,
    subject: 'Donation pickup confirmed on FoodBridge',
    templateKey: 'donation_accepted_ngo',
    body: `You have accepted a donation. Please collect ${foodName}, ${quantity} ${unit} from ${address} between ${startTime} and ${endTime}. Check food condition at pickup and distribute it before ${safeToEatTime}.`,
  });
}

async function sendDonationCollectedEmail({ toEmail, ngoName }) {
  return sendEmail({
    toEmail,
    subject: 'Your FoodBridge donation has been collected',
    templateKey: 'donation_collected',
    body: `Your donation has been collected. Thank you! ${ngoName} has collected your food. We will let you know when it is delivered.`,
  });
}

async function sendDonationDeliveredEmail({ toEmail }) {
  return sendEmail({
    toEmail,
    subject: 'Your FoodBridge donation has been delivered',
    templateKey: 'donation_delivered',
    body: `Your food has been delivered. Your donation has reached people who needed it. Thank you for making a difference.`,
  });
}

async function sendDonationInactiveEmail({ toEmail, code, reasonType }) {
  const phrase = reasonType === 'cancelled' ? 'cancelled' : 'not collected in time';
  return sendEmail({
    toEmail,
    subject: `Update on your FoodBridge donation ${code}`,
    templateKey: `donation_${reasonType}`,
    body: `Your donation is no longer active. Your donation ${code} was ${phrase}. If the food is no longer safe, please dispose of it properly. You are welcome to add a new donation anytime.`,
  });
}

module.exports = {
  sendEmail,
  sendNgoApprovalEmail,
  sendNgoRejectionEmail,
  sendNgoMoreInfoEmail,
  sendDonationListedEmail,
  sendDonationAcceptedDonorEmail,
  sendDonationAcceptedNgoEmail,
  sendDonationCollectedEmail,
  sendDonationDeliveredEmail,
  sendDonationInactiveEmail,
};
