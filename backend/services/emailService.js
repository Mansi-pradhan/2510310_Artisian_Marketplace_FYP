const nodemailer = require("nodemailer");

const sendOtpEmail = async (email, otp) => {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || user;
  const port = Number(process.env.SMTP_PORT || 587);

  if (!host || !user || !pass || !from || !Number.isInteger(port) || port < 1 || port > 65535) {
    const error = new Error("Email delivery is not configured. Set SMTP_HOST, SMTP_USER, SMTP_PASS, and SMTP_FROM.");
    error.status = 503;
    throw error;
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: process.env.SMTP_SECURE === "true" || port === 465,
    auth: { user, pass },
  });
  try {
    await transporter.sendMail({
      from,
      to: email,
      subject: "Your Artisan Marketplace verification code",
      text: `Your email verification code is ${otp}. It expires in 10 minutes. If you did not request this code, you can ignore this email.`,
      html: `<p>Your email verification code is:</p><p style="font-size:24px;font-weight:bold;letter-spacing:4px">${otp}</p><p>It expires in 10 minutes. If you did not request this code, you can ignore this email.</p>`,
    });
  } catch (cause) {
    const error = new Error("Unable to send verification email. Check the SMTP settings and try again.");
    error.status = 503;
    error.cause = cause;
    throw error;
  }
};

module.exports = { sendOtpEmail };
