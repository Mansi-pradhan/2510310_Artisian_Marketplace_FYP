const Cart = require("../models/Cart");
const Product = require("../models/Product");

const getCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");
    res.json({ cart: cart || { items: [] } });
  } catch (error) { next(error); }
};

const addToCart = async (req, res, next) => {
  try {
    const quantity = Number(req.body.quantity || 1);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) return res.status(400).json({ message: "Quantity must be between 1 and 10" });
    const product = await Product.findById(req.body.productId);
    if (!product) return res.status(404).json({ message: "Product not found" });
    if (product.status !== "available") return res.status(409).json({ message: "This piece is currently unavailable" });
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = new Cart({ user: req.user._id, items: [] });
    const item = cart.items.find((entry) => String(entry.product) === String(product._id));
    if (item) item.quantity = Math.min(item.quantity + quantity, 10);
    else cart.items.push({ product: product._id, quantity });
    await cart.save();
    cart = await Cart.findById(cart._id).populate("items.product");
    res.status(201).json({ cart, message: "Added to your bag" });
  } catch (error) { next(error); }
};

module.exports = { getCart, addToCart };
