
const Household = require("../models/Household");
const Inventory = require("../models/Inventory");
const History = require("../models/History");

// Get dashboard summary
const getDashboardSummary = async (req, res) => {
  try {
    // Find logged-in user's household
    const household = await Household.findOne({
      "members.user": req.user.userId
    });

    if (!household) {
      return res.status(404).json({
        message: "You are not part of any household"
      });
    }

    // Get all inventory items
    const items = await Inventory.find({
      household: household._id
    });

    // Total inventory items
    const totalItems = items.length;

    // Get unique categories
    const categories = [
      ...new Set(items.map((item) => item.category))
    ];

    // Get low-stock items
    const lowStockItems = items.filter(
      (item) => item.quantity <= item.minimumQuantity
    );

    // Calculate expiry date range
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const nextSevenDays = new Date(today);
    nextSevenDays.setDate(today.getDate() + 7);
    nextSevenDays.setHours(23, 59, 59, 999);

    // Get expired items
    const expiredItems = items.filter(
      (item) =>
        item.expiryDate &&
        new Date(item.expiryDate) < today
    );

    // Get items expiring within the next 7 days
    const expiringSoonItems = items.filter(
      (item) =>
        item.expiryDate &&
        new Date(item.expiryDate) >= today &&
        new Date(item.expiryDate) <= nextSevenDays
    );

    // Get recent activities
    const recentActivities = await History.find({
      household: household._id
    })
      .populate("user", "name")
      .sort({ createdAt: -1 })
      .limit(5);

    // Send dashboard summary
    res.status(200).json({
      message: "Dashboard summary retrieved successfully",

      totalItems,
      totalCategories: categories.length,

      lowStockCount: lowStockItems.length,
      lowStockItems,

      expiredCount: expiredItems.length,
      expiredItems,

      expiringSoonCount: expiringSoonItems.length,
      expiringSoonItems,

      recentActivities
    });

  } catch (error) {
    console.error("Dashboard error:", error.message);

    res.status(500).json({
      message: "Failed to retrieve dashboard summary"
    });
  }
};

module.exports = { getDashboardSummary };
