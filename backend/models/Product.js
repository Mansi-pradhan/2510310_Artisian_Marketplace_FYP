const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  sellerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
  name: { type: String, required: true, trim: true, maxlength: 140 },
  maker: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, required: true, trim: true, maxlength: 3000 },
  craft: { type: String, required: true, trim: true, maxlength: 80 },
  price: { type: Number, required: true, min: 0 },
  imageUrl: { type: String, default: "" },
  status: { type: String, enum: ["available", "out_of_stock", "unavailable"], default: "available" },
  quantity: { type: Number, default: 1, min: 0 },
  materials: [{ type: String, trim: true }],
  dimensions: { type: String, trim: true, default: "" },
}, { timestamps: true });

module.exports = mongoose.models.Product || mongoose.model("Product", productSchema);
