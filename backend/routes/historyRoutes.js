
const express = require("express");
const router = express.Router();

const { getHistory } = require("../controllers/historyController");
const { protect } = require("../middleware/authMiddleware");

// Get household activity history
router.get("/", protect, getHistory);

module.exports = router;
