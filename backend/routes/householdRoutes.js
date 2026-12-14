
const express = require("express");
const router = express.Router();

const {
  createHousehold,
  joinHousehold,
  getMyHousehold,
  promoteMember,
  demoteMember,
  removeMember,
  renameHousehold
} = require("../controllers/householdController");

const { protect } = require("../middleware/authMiddleware");

// Create household
router.post("/create", protect, createHousehold);

// Join household
router.post("/join", protect, joinHousehold);

// Get logged-in user's household
router.get("/my-household", protect, getMyHousehold);

// Promote a Member to Admin
router.put("/promote/:memberId", protect, promoteMember);

// Demote another Admin to regular Member
router.put("/demote/:memberId", protect, demoteMember);

// Remove a regular Member
router.delete("/remove/:memberId", protect, removeMember);

// Rename household
router.put("/rename", protect, renameHousehold);

module.exports = router;
