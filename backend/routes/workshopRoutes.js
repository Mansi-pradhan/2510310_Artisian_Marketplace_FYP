const express = require("express");
const { authenticate, authorize } = require("../middlewares/authMiddlewares");
const { listWorkshops, listMyWorkshops, listMyBookings, createWorkshop, updateWorkshop, deleteWorkshop, bookWorkshop } = require("../controllers/workshopController");

const router = express.Router();

router.get("/", listWorkshops);
router.get("/mine", authenticate, authorize("seller", "admin"), listMyWorkshops);
router.get("/bookings/mine", authenticate, authorize("buyer", "admin"), listMyBookings);
router.post("/", authenticate, authorize("seller", "admin"), createWorkshop);
router.patch("/:id", authenticate, authorize("seller", "admin"), updateWorkshop);
router.delete("/:id", authenticate, authorize("seller", "admin"), deleteWorkshop);
router.post("/:id/book", authenticate, authorize("buyer", "admin"), bookWorkshop);

module.exports = router;
