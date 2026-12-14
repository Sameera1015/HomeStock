
const History = require("../models/History");
const Household = require("../models/Household");

// Get household activity history
const getHistory = async (req, res) => {
  try {
    const household = await Household.findOne({
      "members.user": req.user.userId
    });

    if (!household) {
      return res.status(404).json({
        message: "You are not part of any household"
      });
    }

    const history = await History.find({
      household: household._id
    })
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "History retrieved successfully",
      count: history.length,
      history
    });

  } catch (error) {
    console.error("Get history error:", error.message);

    res.status(500).json({
      message: "Failed to retrieve history"
    });
  }
};

module.exports = { getHistory };
