import User from "../models/User.js";
import Policy from "../models/Policy.js";

// get the logged in user and their policy count
export const getMe = async (req, res) => {
  try {
    const policyCount = await Policy.countDocuments({ userId: req.user._id });

    res.json({
      user: {
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        isGuest: req.user.isGuest,
        createdAt: req.user.createdAt,
      },
      policyCount,
    });
  } catch (error) {
    res.status(500).json({ message: "failed to load profile" });
  }
};

// change the display name
export const updateMe = async (req, res) => {
  try {
    const name = (req.body.name || "").trim();

    if (!name) {
      return res.status(400).json({ message: "name cannot be empty" });
    }

    req.user.name = name;
    await req.user.save();

    res.json({
      user: {
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        isGuest: req.user.isGuest,
        createdAt: req.user.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "failed to update profile" });
  }
};

// delete the account and all its policies
export const deleteMe = async (req, res) => {
  try {
    await Policy.deleteMany({ userId: req.user._id });
    await User.findByIdAndDelete(req.user._id);
    res.json({ message: "account deleted" });
  } catch (error) {
    res.status(500).json({ message: "failed to delete account" });
  }
};