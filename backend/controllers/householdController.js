
const Household = require("../models/Household");
const crypto = require("crypto");
const mongoose = require("mongoose");
const User = require("../models/User");

// Create a new household
const createHousehold = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        message: "Authenticated user not found"
      });
    }

    if (!user.name || !user.name.trim()) {
      return res.status(400).json({
        message: "User name is required to create a household"
      });
    }

    const existingHousehold = await Household.findOne({
      "members.user": req.user.userId
    });

    if (existingHousehold) {
      return res.status(409).json({
        message: "You already belong to a household"
      });
    }

    let inviteCode;
    let existingInviteCode;

    do {
      inviteCode = crypto.randomBytes(4).toString("hex").toUpperCase();
      existingInviteCode = await Household.findOne({ inviteCode });
    } while (existingInviteCode);

    const household = await Household.create({
      name: user.name.trim(),
      inviteCode,
      admin: req.user.userId,
      members: [
        {
          user: req.user.userId,
          role: "Admin"
        }
      ]
    });

    res.status(201).json({
      message: "Household created successfully",
      household
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to create household",
      error: error.message
    });
  }
};

// Join an existing household
const joinHousehold = async (req, res) => {
  try {
    const { inviteCode } = req.body;

    if (!inviteCode || !inviteCode.trim()) {
      return res.status(400).json({
        message: "Invite code is required"
      });
    }

    const currentHousehold = await Household.findOne({
      "members.user": req.user.userId
    });

    if (currentHousehold) {
      return res.status(409).json({
        message: "You already belong to a household"
      });
    }

    const household = await Household.findOne({
      inviteCode: inviteCode.trim().toUpperCase()
    });

    if (!household) {
      return res.status(404).json({
        message: "Invalid invite code"
      });
    }

    const alreadyMember = household.members.some(
      (member) => member.user.toString() === req.user.userId
    );

    if (alreadyMember) {
      return res.status(409).json({
        message: "You are already a member of this household"
      });
    }

    household.members.push({
      user: req.user.userId,
      role: "Member"
    });

    await household.save();

    res.status(200).json({
      message: "Joined household successfully",
      household
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to join household",
      error: error.message
    });
  }
};

// Get logged-in user's household
const getMyHousehold = async (req, res) => {
  try {
    const household = await Household.findOne({
      "members.user": req.user.userId
    })
      .populate("admin", "name email")
      .populate("members.user", "name email");

    if (!household) {
      return res.status(404).json({
        message: "You are not part of any household"
      });
    }

    res.status(200).json({
      message: "Household retrieved successfully",
      household
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve household"
    });
  }
};

// Promote a Member to Admin
const promoteMember = async (req, res) => {
  try {
    const { memberId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(memberId)) {
      return res.status(400).json({
        message: "Invalid member ID"
      });
    }

    const household = await Household.findOne({
      "members.user": req.user.userId
    });

    if (!household) {
      return res.status(404).json({
        message: "Household not found"
      });
    }

    const currentUser = household.members.find(
      (member) => member.user.toString() === req.user.userId
    );

    if (!currentUser || currentUser.role !== "Admin") {
      return res.status(403).json({
        message: "Only Admins can promote members"
      });
    }

    const targetMember = household.members.find(
      (member) => member.user.toString() === memberId
    );

    if (!targetMember) {
      return res.status(404).json({
        message: "Member not found in this household"
      });
    }

    if (targetMember.role === "Admin") {
      return res.status(409).json({
        message: "This member is already an Admin"
      });
    }

    targetMember.role = "Admin";

    await household.save();

    res.status(200).json({
      message: "Member promoted to Admin successfully",
      household
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to promote member"
    });
  }
};

// Demote another Admin to a regular Member
const demoteMember = async (req, res) => {
  try {
    const { memberId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(memberId)) {
      return res.status(400).json({
        message: "Invalid member ID"
      });
    }

    const household = await Household.findOne({
      "members.user": req.user.userId
    });

    if (!household) {
      return res.status(404).json({
        message: "Household not found"
      });
    }

    const currentUser = household.members.find(
      (member) => member.user.toString() === req.user.userId
    );

    if (!currentUser || currentUser.role !== "Admin") {
      return res.status(403).json({
        message: "Only Admins can demote members"
      });
    }

    if (memberId === req.user.userId) {
      return res.status(403).json({
        message: "Admins cannot demote themselves"
      });
    }

    const targetMember = household.members.find(
      (member) => member.user.toString() === memberId
    );

    if (!targetMember) {
      return res.status(404).json({
        message: "Member not found in this household"
      });
    }

    if (targetMember.role !== "Admin") {
      return res.status(409).json({
        message: "This member is not an Admin"
      });
    }

    if (targetMember.user.toString() === household.admin.toString()) {
      return res.status(403).json({
        message: "The household creator cannot be demoted"
      });
    }

    const adminCount = household.members.filter(
      (member) => member.role === "Admin"
    ).length;

    if (adminCount <= 1) {
      return res.status(409).json({
        message: "The household must have at least one Admin"
      });
    }

    targetMember.role = "Member";
    await household.save();

    return res.status(200).json({
      message: "Admin demoted to Member successfully",
      household
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to demote member"
    });
  }
};

// Remove a regular Member from household
const removeMember = async (req, res) => {
  try {
    const { memberId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(memberId)) {
      return res.status(400).json({
        message: "Invalid member ID"
      });
    }

    const household = await Household.findOne({
      "members.user": req.user.userId
    });

    if (!household) {
      return res.status(404).json({
        message: "Household not found"
      });
    }

    const currentUser = household.members.find(
      (member) => member.user.toString() === req.user.userId
    );

    if (!currentUser || currentUser.role !== "Admin") {
      return res.status(403).json({
        message: "Only Admins can remove members"
      });
    }

    const targetMember = household.members.find(
      (member) => member.user.toString() === memberId
    );

    if (!targetMember) {
      return res.status(404).json({
        message: "Member not found in this household"
      });
    }

    if (
      targetMember.role === "Admin" ||
      targetMember.user.toString() === household.admin.toString()
    ) {
      return res.status(403).json({
        message: "Admins cannot be removed from the household"
      });
    }

    household.members = household.members.filter(
      (member) => member.user.toString() !== memberId
    );

    await household.save();

    res.status(200).json({
      message: "Member removed successfully",
      household
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to remove member"
    });
  }
};

// Rename the authenticated Admin's household
const renameHousehold = async (req, res) => {
  try {
    const { name } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        message: "Household name is required"
      });
    }

    const household = await Household.findOne({
      "members.user": req.user.userId
    });

    if (!household) {
      return res.status(404).json({
        message: "Household not found"
      });
    }

    const currentUser = household.members.find(
      (member) => member.user.toString() === req.user.userId
    );

    if (!currentUser || currentUser.role !== "Admin") {
      return res.status(403).json({
        message: "Only Admins can rename the household"
      });
    }

    household.name = name.trim();
    await household.save();

    return res.status(200).json({
      message: "Household name updated successfully",
      household
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to rename household"
    });
  }
};

module.exports = {
  createHousehold,
  joinHousehold,
  getMyHousehold,
  promoteMember,
  demoteMember,
  removeMember,
  renameHousehold
};
