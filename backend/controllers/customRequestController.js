const CustomRequest = require("../models/CustomRequest");
const Product = require("../models/Product");
const Workshop = require("../models/Workshop");
const User = require("../models/User");
const mongoose = require("mongoose");

const listMyRequests = async (req, res, next) => {
  try {
    let filter = { customer: req.user._id };
    if (req.user.role === "admin") filter = {};
    if (req.user.role === "seller") {
      const [products, workshops] = await Promise.all([
        Product.find({ sellerId: req.user._id }).distinct("craft"),
        Workshop.find({ sellerId: req.user._id }).distinct("category"),
      ]);
      filter = { $or: [{ sellerId: req.user._id }, { sellerId: { $exists: false }, category: { $in: [...new Set([...products, ...workshops])] } }] };
    }
    const requests = await CustomRequest.find(filter).sort({ updatedAt: -1 }).limit(100);
    res.json({ requests });
  } catch (error) { next(error); }
};

const createRequest = async (req, res, next) => {
  try {
    if (!["buyer", "admin"].includes(req.user.role)) return res.status(403).json({ message: "Only buyers can send custom order requests" });
    const { title, description, category, budget, quantity, neededBy, materials, deliveryArea, sellerId } = req.body;
    if (sellerId && (!mongoose.isValidObjectId(sellerId) || !await User.exists({ _id: sellerId, role: "seller" }))) return res.status(400).json({ message: "Please choose an active seller" });
    const request = await CustomRequest.create({
      customer: req.user._id, sellerId: sellerId || undefined, title, description, category, budget, quantity, neededBy, materials, deliveryArea,
      messages: [{ sender: req.user._id, senderName: req.user.name, body: description }],
    });
    res.status(201).json({ request });
  } catch (error) { next(error); }
};

const addMessage = async (req, res, next) => {
  try {
    const body = String(req.body.message || "").trim();
    if (!body || body.length > 2000) return res.status(400).json({ message: "Message must be between 1 and 2000 characters" });
    const request = await CustomRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Request not found" });
    const isOwner = String(request.customer) === String(req.user._id);
    const isAdmin = req.user.role === "admin";
    let isAssignedSeller = String(request.sellerId || "") === String(req.user._id);
    if (!isOwner && !isAdmin && req.user.role === "seller" && !request.sellerId) {
      const [ownsProduct, ownsWorkshop] = await Promise.all([
        Product.exists({ sellerId: req.user._id, craft: request.category }),
        Workshop.exists({ sellerId: req.user._id, category: request.category }),
      ]);
      isAssignedSeller = Boolean(ownsProduct || ownsWorkshop);
    }
    if (!isOwner && !isAdmin && !isAssignedSeller) return res.status(403).json({ message: "You cannot access this conversation" });
    if (request.status === "closed") return res.status(409).json({ message: "This request is closed" });
    request.messages.push({ sender: req.user._id, senderName: req.user.name, body });
    if (isAssignedSeller && !request.sellerId) {
      request.sellerId = req.user._id;
      request.makerName = req.user.name;
    }
    if (isOwner && request.status === "new") request.status = "in_discussion";
    await request.save();
    res.status(201).json({ request });
  } catch (error) { next(error); }
};

module.exports = { listMyRequests, createRequest, addMessage };
