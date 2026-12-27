const Product = require("../models/Product");
const mongoose = require("mongoose");

const listProducts = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.craft && req.query.craft !== "All handmade") filter.craft = new RegExp(`^${req.query.craft.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
    if (req.query.search) filter.$or = ["name", "maker", "craft"].map((field) => ({ [field]: new RegExp(req.query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") }));
    const products = await Product.find(filter).sort({ createdAt: -1 }).limit(100);
    res.json({ products });
  } catch (error) { next(error); }
};

const getProduct = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Product not found" });
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json({ product });
  } catch (error) { next(error); }
};

const createProduct = async (req, res, next) => {
  try {
    const product = await Product.create({ ...req.body, sellerId: req.user.role === "admin" ? req.body.sellerId || req.user._id : req.user._id, maker: req.user.role === "admin" ? req.body.maker || req.user.name : req.user.name });
    res.status(201).json({ product });
  } catch (error) { next(error); }
};

const listMyProducts = async (req, res, next) => {
  try {
    const filter = req.user.role === "admin" ? {} : { sellerId: req.user._id };
    const products = await Product.find(filter).sort({ createdAt: -1 }).limit(200);
    res.json({ products });
  } catch (error) { next(error); }
};

const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    if (req.user.role !== "admin" && String(product.sellerId) !== String(req.user._id)) return res.status(403).json({ message: "You can only edit your own products" });
    const allowed = ["name", "description", "craft", "price", "imageUrl", "status", "quantity", "materials", "dimensions"];
    allowed.forEach((field) => { if (req.body[field] !== undefined) product[field] = req.body[field]; });
    if (req.user.role === "admin" && req.body.sellerId) product.sellerId = req.body.sellerId;
    await product.save();
    res.json({ product });
  } catch (error) { next(error); }
};

const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    if (req.user.role !== "admin" && String(product.sellerId) !== String(req.user._id)) return res.status(403).json({ message: "You can only remove your own products" });
    await product.deleteOne();
    res.json({ message: "Product removed" });
  } catch (error) { next(error); }
};

module.exports = { listProducts, getProduct, listMyProducts, createProduct, updateProduct, deleteProduct };
