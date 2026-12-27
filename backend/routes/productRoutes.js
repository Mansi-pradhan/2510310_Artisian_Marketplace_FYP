const express = require("express");
const { authenticate, authorize } = require("../middlewares/authMiddlewares");
const { listProducts, getProduct, listMyProducts, createProduct, updateProduct, deleteProduct } = require("../controllers/productController");

const router = express.Router();

router.get("/", listProducts);
router.get("/mine", authenticate, authorize("seller", "admin"), listMyProducts);
router.get("/:id", getProduct);
router.post("/", authenticate, authorize("seller", "admin"), createProduct);
router.patch("/:id", authenticate, authorize("seller", "admin"), updateProduct);
router.delete("/:id", authenticate, authorize("seller", "admin"), deleteProduct);

module.exports = router;
