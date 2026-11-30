const nodemailer = require('nodemailer');

let transporter;
const getTransporter = () => {
  if (!process.env.SMTP_HOST) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: parseInt(process.env.SMTP_PORT || '587', 10) === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
  }
  return transporter;
};

// Never throws: email failures must not break signup/forgot-password.
const sendMail = async ({ to, subject, text, html }) => {
  const t = getTransporter();
  if (!t) {
    console.log(`📧 [DEV mail] To: ${to} | ${subject}\n${text}`);
    return;
  }
  try {
    await t.sendMail({ from: process.env.MAIL_FROM || 'Monevo <no-reply@monevo.app>', to, subject, text, html });
  } catch (err) {
    console.error('Mail error:', err.message);
  }
};

const clientUrl = () => (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim().replace(/\/$/, '');

const sendVerificationEmail = (user, token) => {
  const link = `${clientUrl()}/verify-email/${token}`;
  return sendMail({
    to: user.email,
    subject: 'Verify your Monevo email',
    text: `Hi ${user.name},\n\nVerify your email: ${link}\n`,
    html: `<p>Hi ${user.name},</p><p><a href="${link}">Verify your email</a></p>`,
  });
};

const sendResetEmail = (user, token) => {
  const link = `${clientUrl()}/reset-password/${token}`;
  return sendMail({
    to: user.email,
    subject: 'Reset your Monevo password',
    text: `Hi ${user.name},\n\nReset your password (valid 1 hour): ${link}\n\nIgnore this if it wasn't you.`,
    html: `<p>Hi ${user.name},</p><p><a href="${link}">Reset your password</a> (valid 1 hour)</p>`,
  });
};

module.exports = { sendMail, sendVerificationEmail, sendResetEmail };
