const nodemailer = require('nodemailer');
const logger = require('./logger');

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

const sendVerificationEmail = async (toEmail, fullName, verificationToken) => {
  const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}`;
  const transporter = createTransporter();

  const mailOptions = {
    from: `"FinanceApp" <${process.env.SMTP_USER}>`,
    to: toEmail,
    subject: 'Verify your FinanceApp account',
    html: `
      <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563EB;">Welcome to FinanceApp, ${fullName}!</h2>
        <p>Please verify your email address to activate your account.</p>
        <a href="${verificationUrl}" 
           style="display: inline-block; background: #2563EB; color: white; padding: 12px 24px; 
                  border-radius: 8px; text-decoration: none; font-weight: 600;">
          Verify Email
        </a>
        <p style="color: #6B7280; font-size: 13px; margin-top: 24px;">
          If you didn't create this account, you can safely ignore this email.
        </p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    logger.info(`Verification email sent to ${toEmail}`);
  } catch (error) {
    logger.error(`Failed to send verification email to ${toEmail}:`, error);
    throw error;
  }
};

const sendPasswordResetOTP = async (toEmail, fullName, otp) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: `"FinanceApp" <${process.env.SMTP_USER}>`,
    to: toEmail,
    subject: 'Your FinanceApp password reset code',
    html: `
      <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563EB;">Password Reset</h2>
        <p>Hi ${fullName}, use this OTP to reset your password. It expires in 15 minutes.</p>
        <div style="background: #F3F4F6; padding: 24px; border-radius: 12px; text-align: center;">
          <span style="font-size: 36px; font-weight: 700; letter-spacing: 8px; color: #111827;">
            ${otp}
          </span>
        </div>
        <p style="color: #6B7280; font-size: 13px; margin-top: 24px;">
          If you didn't request this, please ignore this email.
        </p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    logger.info(`Password reset OTP sent to ${toEmail}`);
  } catch (error) {
    logger.error(`Failed to send OTP to ${toEmail}:`, error);
    throw error;
  }
};

module.exports = { sendVerificationEmail, sendPasswordResetOTP };
