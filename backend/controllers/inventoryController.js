
const mongoose = require("mongoose");

const Inventory = require("../models/Inventory");
const Household = require("../models/Household");
const History = require("../models/History");

// Validate a non-negative number
const isValidQuantity = (value) => {
  return typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0;
};

// Validate expiry date
const isValidExpiryDate = (value) => {
  return typeof value === "string" &&
    value.trim() !== "" &&
    !Number.isNaN(Date.parse(value));
};

// Add inventory item
const addInventoryItem = async (req, res) => {
  try {
    const {
      name,
      category,
      quantity,
      unit,
      minimumQuantity,
      expiryDate
    } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof category !== "string" ||
      !category.trim() ||
      quantity === undefined ||
      typeof unit !== "string" ||
      !unit.trim()
    ) {
      return res.status(400).json({
        message: "Please provide valid name, category, quantity and unit"
      });
    }

    if (
      !isValidQuantity(quantity) ||
      (minimumQuantity !== undefined &&
        !isValidQuantity(minimumQuantity))
    ) {
      return res.status(400).json({
        message: "Quantity values must be valid non-negative numbers"
      });
    }

    if (
      expiryDate !== undefined &&
      expiryDate !== null &&
      expiryDate !== "" &&
      !isValidExpiryDate(expiryDate)
    ) {
      return res.status(400).json({
        message: "Please provide a valid expiry date"
      });
    }

    const household = await Household.findOne({
      "members.user": req.user.userId
    });

    if (!household) {
      return res.status(404).json({
        message: "You are not part of any household"
      });
    }

    const item = await Inventory.create({
      name: name.trim(),
      category: category.trim(),
      quantity,
      unit: unit.trim(),
      minimumQuantity,
      expiryDate: expiryDate || null,
      household: household._id,
      addedBy: req.user.userId
    });

    await History.create({
      household: household._id,
      user: req.user.userId,
      action: "Added",
      itemName: item.name,
      details: `Added ${item.name} with quantity ${item.quantity} ${item.unit}`
    });

    res.status(201).json({
      message: "Inventory item added successfully",
      item
    });

  } catch (error) {
    console.error("Add inventory error:", error.message);

    res.status(500).json({
      message: "Failed to add inventory item"
    });
  }
};

// Get all household inventory items
const getInventoryItems = async (req, res) => {
  try {
    const household = await Household.findOne({
      "members.user": req.user.userId
    });

    if (!household) {
      return res.status(404).json({
        message: "You are not part of any household"
      });
    }

    const items = await Inventory.find({
      household: household._id
    })
      .populate("addedBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Inventory items retrieved successfully",
      count: items.length,
      items
    });

  } catch (error) {
    console.error("Get inventory error:", error.message);

    res.status(500).json({
      message: "Failed to retrieve inventory items"
    });
  }
};

// Update inventory item
const updateInventoryItem = async (req, res) => {
  try {
    const {
      name,
      category,
      quantity,
      unit,
      minimumQuantity,
      expiryDate
    } = req.body;

    // Validate item ID
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid inventory item ID"
      });
    }

    const household = await Household.findOne({
      "members.user": req.user.userId
    });

    if (!household) {
      return res.status(404).json({
        message: "You are not part of any household"
      });
    }

    const existingItem = await Inventory.findOne({
      _id: req.params.id,
      household: household._id
    });

    if (!existingItem) {
      return res.status(404).json({
        message: "Inventory item not found"
      });
    }

    const updates = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          message: "Item name cannot be empty"
        });
      }
      updates.name = name.trim();
    }

    if (category !== undefined) {
      if (typeof category !== "string" || !category.trim()) {
        return res.status(400).json({
          message: "Category cannot be empty"
        });
      }
      updates.category = category.trim();
    }

    if (quantity !== undefined) {
      if (!isValidQuantity(quantity)) {
        return res.status(400).json({
          message: "Quantity must be a valid non-negative number"
        });
      }
      updates.quantity = quantity;
    }

    if (unit !== undefined) {
      if (typeof unit !== "string" || !unit.trim()) {
        return res.status(400).json({
          message: "Unit cannot be empty"
        });
      }
      updates.unit = unit.trim();
    }

    if (minimumQuantity !== undefined) {
      if (!isValidQuantity(minimumQuantity)) {
        return res.status(400).json({
          message: "Minimum quantity must be a valid non-negative number"
        });
      }
      updates.minimumQuantity = minimumQuantity;
    }

    if (expiryDate !== undefined) {
      if (
        expiryDate !== null &&
        !isValidExpiryDate(expiryDate)
      ) {
        return res.status(400).json({
          message: "Please provide a valid expiry date or null"
        });
      }

      updates.expiryDate = expiryDate === null
        ? null
        : new Date(expiryDate);
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "Please provide at least one field to update"
      });
    }

    // Track actual changes for history
    const changes = {};

    for (const field of Object.keys(updates)) {
      const oldValue = existingItem[field];
      const newValue = updates[field];

      const oldComparable =
        oldValue instanceof Date
          ? oldValue.getTime()
          : oldValue;

      const newComparable =
        newValue instanceof Date
          ? newValue.getTime()
          : newValue;

      if (String(oldComparable) !== String(newComparable)) {
        changes[field] = {
          from: oldValue,
          to: newValue
        };
      }
    }

    Object.assign(existingItem, updates);

    const item = await existingItem.save();

    // Record update in history only when values changed
    if (Object.keys(changes).length > 0) {
      await History.create({
        household: household._id,
        user: req.user.userId,
        action: "Updated",
        itemName: item.name,
        details: `Updated ${item.name}`,
        changes
      });
    }

    await item.populate("addedBy", "name email");

    res.status(200).json({
      message: "Inventory item updated successfully",
      item
    });

  } catch (error) {
    console.error("Update inventory error:", error.message);

    res.status(500).json({
      message: "Failed to update inventory item"
    });
  }
};

// Delete inventory item
const deleteInventoryItem = async (req, res) => {
  try {
    // Validate item ID
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid inventory item ID"
      });
    }

    const household = await Household.findOne({
      "members.user": req.user.userId
    });

    if (!household) {
      return res.status(404).json({
        message: "You are not part of any household"
      });
    }

    const item = await Inventory.findOne({
      _id: req.params.id,
      household: household._id
    });

    if (!item) {
      return res.status(404).json({
        message: "Inventory item not found"
      });
    }

    await History.create({
      household: household._id,
      user: req.user.userId,
      action: "Deleted",
      itemName: item.name,
      details: `Deleted ${item.name} with quantity ${item.quantity} ${item.unit}`
    });

    await item.deleteOne();

    res.status(200).json({
      message: "Inventory item deleted successfully",
      item
    });

  } catch (error) {
    console.error("Delete inventory error:", error.message);

    res.status(500).json({
      message: "Failed to delete inventory item"
    });
  }
};

module.exports = {
  addInventoryItem,
  getInventoryItems,
  updateInventoryItem,
  deleteInventoryItem
};
