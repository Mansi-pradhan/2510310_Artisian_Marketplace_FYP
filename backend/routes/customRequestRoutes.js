const express = require("express");
const { authenticate, authorize } = require("../middlewares/authMiddlewares");
const { listMyRequests, createRequest, addMessage } = require("../controllers/customRequestController");

const router = express.Router();

router.use(authenticate);
router.get("/mine", listMyRequests);
router.post("/", authorize("buyer", "admin"), createRequest);
router.post("/:id/messages", addMessage);

module.exports = router;
