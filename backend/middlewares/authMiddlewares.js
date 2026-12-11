const jwt = require("jsonwebtoken");
const { z } = require("zod");
const User = require("../models/User");

const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100, "Name must be 100 characters or fewer"),
  email: z.string().trim().email("A valid email is required").transform((email) => email.toLowerCase()),
  password: z.string().min(8, "Password must be at least 8 characters").regex(/[A-Z]/, "Password must contain at least one uppercase letter").regex(/[a-z]/, "Password must contain at least one lowercase letter").regex(/[0-9]/, "Password must contain at least one number").regex(/[^A-Za-z0-9]/, "Password must contain at least one special character"),
  role: z.enum(["customer", "artisan"]).default("customer"),
});

const loginSchema = z.object({
  email: z.string().trim().email("A valid email is required").transform((email) => email.toLowerCase()),
  password: z.string().min(8, "Password must be at least 8 characters").regex(/[A-Z]/, "Password must contain at least one uppercase letter").regex(/[a-z]/, "Password must contain at least one lowercase letter").regex(/[0-9]/, "Password must contain at least one number").regex(/[^A-Za-z0-9]/, "Password must contain at least one special character"),
});

const verifyOtpSchema = z.object({
  email: z.string().trim().email("A valid email is required").transform((email) => email.toLowerCase()),
  otp: z.string().regex(/^\d{6}$/, "OTP must be a 6-digit code"),
});

const resendOtpSchema = z.object({
  email: z.string().trim().email("A valid email is required").transform((email) => email.toLowerCase()),
});

const validateBody = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      message: "Request validation failed",
      errors: result.error.issues.map(({ path, message }) => ({ field: path.join("."), message })),
    });
  }

  req.body = result.data;
  next();
};

const authenticate = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Authentication required" });
    }
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ message: "JWT_SECRET is not configured" });
    }

    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    const user = await User.findById(payload.sub);
    if (!user) return res.status(401).json({ message: "Invalid or expired token" });

    req.user = user;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Invalid or expired token" });
    }
    next(error);
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: "Authentication required" });
  if (!roles.includes(req.user.role)) return res.status(403).json({ message: "You are not allowed to access this resource" });
  next();
};

module.exports = { authenticate, authorize, validateBody, registerSchema, loginSchema, verifyOtpSchema, resendOtpSchema };
