const express = require("express");
const { authenticate, authorize } = require("../middlewares/authMiddlewares");
const { listSellers } = require("../controllers/sellerController");

const router = express.Router();
router.get("/", authenticate, authorize("buyer", "admin"), listSellers);

module.exports = router;
