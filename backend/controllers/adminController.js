const mongoose = require("mongoose");
const User = require("../models/User");
const Product = require("../models/Product");
const Workshop = require("../models/Workshop");
const CustomRequest = require("../models/CustomRequest");

const overview = async (req, res, next) => {
  try {
    const [users, products, courses, customRequests, recentUsers] = await Promise.all([
      User.countDocuments(), Product.countDocuments(), Workshop.countDocuments(), CustomRequest.countDocuments(),
      User.find().select("name email role emailVerified createdAt").sort({ createdAt: -1 }).limit(100),
    ]);
    const roles = await User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]);
    res.json({ overview: { users, products, courses, customRequests, roles: Object.fromEntries(roles.map((item) => [item._id, item.count])) }, users: recentUsers });
  } catch (error) { next(error); }
};

const updateUserRole = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "User not found" });
    const { role } = req.body;
    if (!["buyer", "seller", "admin"].includes(role)) return res.status(400).json({ message: "Choose buyer, seller, or admin" });
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    if (String(user._id) === String(req.user._id) && role !== "admin") return res.status(409).json({ message: "You cannot remove your own admin access" });
    if (user.role === "admin" && role !== "admin" && await User.countDocuments({ role: "admin" }) <= 1) return res.status(409).json({ message: "At least one admin account must remain" });
    user.role = role;
    await user.save();
    res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role, emailVerified: user.emailVerified, createdAt: user.createdAt } });
  } catch (error) { next(error); }
};

module.exports = { overview, updateUserRole };
