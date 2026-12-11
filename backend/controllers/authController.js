const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { sendOtpEmail } = require("../services/emailService");

const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_RESEND_MS = 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

const ensureJwtSecret = () => {
  if (process.env.JWT_SECRET) return;
  const error = new Error("JWT_SECRET is not configured");
  error.status = 500;
  throw error;
};

const createToken = (user) => jwt.sign(
  { sub: user._id.toString(), role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN || "1d" },
);

const hashOtp = (otp) => crypto
  .createHmac("sha256", process.env.JWT_SECRET)
  .update(otp)
  .digest("hex");

const clearOtp = (user) => {
  user.otpHash = undefined;
  user.otpExpiresAt = undefined;
  user.otpSentAt = undefined;
  user.otpAttempts = 0;
};

const issueOtp = async (user) => {
  const retryAfter = user.otpSentAt
    ? OTP_RESEND_MS - (Date.now() - user.otpSentAt.getTime())
    : 0;
  if (retryAfter > 0) {
    const error = new Error("Please wait before requesting another code");
    error.status = 429;
    error.retryAfterSeconds = Math.ceil(retryAfter / 1000);
    throw error;
  }

  const otp = crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");
  user.otpHash = hashOtp(otp);
  user.otpExpiresAt = new Date(Date.now() + OTP_TTL_MS);
  user.otpSentAt = new Date();
  user.otpAttempts = 0;
  await user.save();

  try {
    await sendOtpEmail(user.email, otp);
  } catch (error) {
    clearOtp(user);
    await user.save();
    throw error;
  }
};

const register = async (req, res, next) => {
  try {
    ensureJwtSecret();
    const userData = req.body;
    if (await User.exists({ email: userData.email })) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }

    const user = await User.create(userData);
    try {
      await issueOtp(user);
    } catch (error) {
      await User.findByIdAndDelete(user._id);
      throw error;
    }

    return res.status(201).json({
      message: "A verification code was sent to your email",
      requiresOtp: true,
      email: user.email,
    });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "An account with this email already exists" });
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    ensureJwtSecret();
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    if (!user.emailVerified) {
      return res.status(403).json({ message: "Verify your email before logging in" });
    }

    return res.json({ user: publicUser(user), token: createToken(user) });
  } catch (error) {
    next(error);
  }
};

const verifyOtp = async (req, res, next) => {
  try {
    ensureJwtSecret();
    const { email, otp } = req.body;
    const user = await User.findOne({ email }).select("+otpHash +otpExpiresAt +otpSentAt +otpAttempts");
    if (!user || user.emailVerified || !user.otpHash) {
      return res.status(400).json({ message: "Invalid or expired verification code" });
    }
    if (!user.otpExpiresAt || user.otpExpiresAt.getTime() <= Date.now()) {
      clearOtp(user);
      await user.save();
      return res.status(400).json({ message: "Invalid or expired verification code" });
    }

    const expected = Buffer.from(user.otpHash, "hex");
    const actual = Buffer.from(hashOtp(otp), "hex");
    if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
      user.otpAttempts += 1;
      if (user.otpAttempts >= OTP_MAX_ATTEMPTS) clearOtp(user);
      await user.save();
      return res.status(400).json({ message: "Invalid or expired verification code" });
    }

    user.emailVerified = true;
    clearOtp(user);
    await user.save();

    return res.json({ user: publicUser(user), token: createToken(user) });
  } catch (error) {
    next(error);
  }
};

const resendRegistrationOtp = async (req, res, next) => {
  try {
    ensureJwtSecret();
    const user = await User.findOne({ email: req.body.email, emailVerified: false })
      .select("+otpHash +otpExpiresAt +otpSentAt +otpAttempts");

    if (user) {
      try {
        await issueOtp(user);
      } catch (error) {
        if (error.status !== 429) throw error;
      }
    }

    return res.status(202).json({ message: "If the account needs verification, a code has been sent" });
  } catch (error) {
    next(error);
  }
};

const getCurrentUser = (req, res) => res.json({ user: publicUser(req.user) });

module.exports = { register, login, verifyOtp, resendRegistrationOtp, getCurrentUser };
