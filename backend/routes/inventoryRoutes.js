
const express = require("express");
const router = express.Router();

const {
  addInventoryItem,
  getInventoryItems,
  updateInventoryItem,
  deleteInventoryItem
} = require("../controllers/inventoryController");

const { protect } = require("../middleware/authMiddleware");

// Add inventory item
router.post("/", protect, addInventoryItem);

// Get all household inventory items
router.get("/", protect, getInventoryItems);

// Update inventory item
router.put("/:id", protect, updateInventoryItem);

// Delete inventory item
router.delete("/:id", protect, deleteInventoryItem);

module.exports = router;
