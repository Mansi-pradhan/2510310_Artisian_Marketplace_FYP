const express = require("express");
const { authenticate, authorize } = require("../middlewares/authMiddlewares");
const { getCart, addToCart } = require("../controllers/cartController");

const router = express.Router();
router.use(authenticate, authorize("buyer", "admin"));
router.get("/mine", getCart);
router.post("/items", addToCart);

module.exports = router;
