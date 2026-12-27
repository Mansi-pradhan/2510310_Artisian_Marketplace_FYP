const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  senderName: { type: String, required: true },
  body: { type: String, required: true, trim: true, maxlength: 2000 },
}, { timestamps: true });

const customRequestSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  sellerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
  makerName: { type: String, default: "Maker matching team" },
  title: { type: String, required: true, trim: true, maxlength: 140 },
  description: { type: String, required: true, trim: true, maxlength: 3000 },
  category: { type: String, required: true, trim: true, maxlength: 80 },
  budget: { type: Number, min: 0 },
  quantity: { type: Number, min: 1, default: 1 },
  neededBy: { type: Date },
  materials: { type: String, trim: true, maxlength: 500 },
  deliveryArea: { type: String, trim: true, maxlength: 120 },
  status: { type: String, enum: ["new", "in_discussion", "quoted", "accepted", "closed"], default: "new" },
  messages: [messageSchema],
}, { timestamps: true });

module.exports = mongoose.models.CustomRequest || mongoose.model("CustomRequest", customRequestSchema);
