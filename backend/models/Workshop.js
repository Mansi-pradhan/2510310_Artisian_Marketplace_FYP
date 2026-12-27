const mongoose = require("mongoose");

const workshopSchema = new mongoose.Schema({
  sellerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
  title: { type: String, required: true, trim: true, maxlength: 140 },
  maker: { type: String, required: true, trim: true, maxlength: 100 },
  category: { type: String, required: true, trim: true, maxlength: 80 },
  description: { type: String, required: true, trim: true, maxlength: 2000 },
  date: { type: Date, required: true },
  duration: { type: String, required: true, trim: true },
  level: { type: String, default: "Beginner friendly" },
  price: { type: Number, required: true, min: 0 },
  seats: { type: Number, default: 12, min: 0 },
  attendeeIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  imageUrl: { type: String, default: "" },
  location: { type: String, default: "The Artisan Studio" },
}, { timestamps: true });

module.exports = mongoose.models.Workshop || mongoose.model("Workshop", workshopSchema);
