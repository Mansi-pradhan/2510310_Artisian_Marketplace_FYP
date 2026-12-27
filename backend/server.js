const path = require("path");

require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const workshopRoutes = require("./routes/workshopRoutes");
const customRequestRoutes = require("./routes/customRequestRoutes");
const cartRoutes = require("./routes/cartRoutes");
const adminRoutes = require("./routes/adminRoutes");
const User = require("./models/User");
const sellerRoutes = require("./routes/sellerRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: process.env.CLIENT_URL || true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/workshops", workshopRoutes);
app.use("/api/custom-requests", customRequestRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/sellers", sellerRoutes);

app.get("/", (req, res) => {
  res.json({ message: "Artisan Marketplace API is running" });
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((error, req, res, next) => {
  console.error(error);
  if (error.retryAfterSeconds) res.set("Retry-After", String(error.retryAfterSeconds));
  res.status(error.status || 500).json({
    message: error.message || "Internal server error",
    ...(error.retryAfterSeconds ? { retryAfterSeconds: error.retryAfterSeconds } : {}),
  });
});

const startServer = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is not defined");
    }

    await connectDB();
    await User.updateMany({ role: "customer" }, { $set: { role: "buyer" } });
    await User.updateMany({ role: "artisan" }, { $set: { role: "seller" } });
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = app;
