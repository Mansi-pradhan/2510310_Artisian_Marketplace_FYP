const express = require("express");
const { authenticate, authorize } = require("../middlewares/authMiddlewares");
const { overview, updateUserRole } = require("../controllers/adminController");

const router = express.Router();
router.use(authenticate, authorize("admin"));
router.get("/overview", overview);
router.patch("/users/:id/role", updateUserRole);

module.exports = router;
