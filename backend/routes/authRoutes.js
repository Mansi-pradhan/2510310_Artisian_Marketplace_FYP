const express = require("express");
const { register, login, verifyOtp, resendRegistrationOtp, getCurrentUser } = require("../controllers/authController");
const { authenticate, validateBody, registerSchema, loginSchema, verifyOtpSchema, resendOtpSchema } = require("../middlewares/authMiddlewares");

const router = express.Router();

router.post("/register", validateBody(registerSchema), register);
router.post("/login", validateBody(loginSchema), login);
router.post("/verify-otp", validateBody(verifyOtpSchema), verifyOtp);
router.post("/resend-registration-otp", validateBody(resendOtpSchema), resendRegistrationOtp);
router.get("/me", authenticate, getCurrentUser);

module.exports = router;
