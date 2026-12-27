const Workshop = require("../models/Workshop");
const mongoose = require("mongoose");

const listWorkshops = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.category && req.query.category !== "All workshops") filter.category = req.query.category;
    const workshops = await Workshop.find(filter).sort({ date: 1 }).limit(100);
    res.json({ workshops });
  } catch (error) { next(error); }
};

const listMyWorkshops = async (req, res, next) => {
  try {
    const filter = req.user.role === "admin" ? {} : { sellerId: req.user._id };
    const workshops = await Workshop.find(filter).sort({ date: 1 });
    res.json({ workshops });
  } catch (error) { next(error); }
};

const listMyBookings = async (req, res, next) => {
  try {
    const workshops = await Workshop.find({ attendeeIds: req.user._id }).sort({ date: 1 });
    res.json({ workshops });
  } catch (error) { next(error); }
};

const createWorkshop = async (req, res, next) => {
  try {
    const workshop = await Workshop.create({ ...req.body, sellerId: req.user.role === "admin" ? req.body.sellerId || req.user._id : req.user._id, maker: req.user.role === "admin" ? req.body.maker || req.user.name : req.user.name });
    res.status(201).json({ workshop });
  } catch (error) { next(error); }
};

const updateWorkshop = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Course not found" });
    const workshop = await Workshop.findById(req.params.id);
    if (!workshop) return res.status(404).json({ message: "Course not found" });
    if (req.user.role !== "admin" && String(workshop.sellerId) !== String(req.user._id)) return res.status(403).json({ message: "You can only edit your own courses" });
    ["title", "category", "description", "date", "duration", "level", "price", "seats", "imageUrl", "location"].forEach((field) => { if (req.body[field] !== undefined) workshop[field] = req.body[field]; });
    if (req.user.role === "admin" && req.body.sellerId) workshop.sellerId = req.body.sellerId;
    await workshop.save();
    res.json({ workshop });
  } catch (error) { next(error); }
};

const deleteWorkshop = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Course not found" });
    const workshop = await Workshop.findById(req.params.id);
    if (!workshop) return res.status(404).json({ message: "Course not found" });
    if (req.user.role !== "admin" && String(workshop.sellerId) !== String(req.user._id)) return res.status(403).json({ message: "You can only remove your own courses" });
    await workshop.deleteOne();
    res.json({ message: "Course removed" });
  } catch (error) { next(error); }
};

const bookWorkshop = async (req, res, next) => {
  try {
    const workshop = await Workshop.findById(req.params.id);
    if (!workshop) return res.status(404).json({ message: "Workshop not found" });
    if (workshop.attendeeIds.some((id) => String(id) === String(req.user._id))) return res.status(409).json({ message: "You already reserved a place in this workshop" });
    if (!workshop.seats) return res.status(409).json({ message: "This workshop is full" });
    workshop.attendeeIds.push(req.user._id);
    workshop.seats -= 1;
    await workshop.save();
    res.status(201).json({ message: "Your place is reserved", workshop });
  } catch (error) { next(error); }
};

module.exports = { listWorkshops, listMyWorkshops, listMyBookings, createWorkshop, updateWorkshop, deleteWorkshop, bookWorkshop };
