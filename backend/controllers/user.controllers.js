const User = require("../models/user.model");
const bcrypt = require("bcryptjs");

const getAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const users = await User.find()
      .select("-password")
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 }); // Newest first

    const total = await User.countDocuments();

    res.status(200).json({
      success: true,
      data: users,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalRecords: total,
        limit: limit,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching users" });
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching user" });
  }
};

const updateUser = async (req, res) => {
  try {
    if (req.params.id !== req.user.id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Forbidden - You can only update your own profile",
      });
    }

    const { name, contact, password, email, bio, location, telegram } =
      req.body || {};

    const updates = {};
    if (name) updates.name = name;
    if (contact) updates.contact = contact;
    if (email) updates.email = email;
    if (bio) updates.bio = bio;
    if (location) updates.location = location;
    if (typeof telegram === "string") updates.telegram = telegram.trim();

    if (req.files?.image) {
      const imagePath = req.files.image[0].path;

      const path = require("path");
      const uploadDir = path.join(__dirname, "../uploads");
      const resolvedPath = path.resolve(imagePath);

      if (!resolvedPath.startsWith(uploadDir)) {
        return res.status(400).json({
          success: false,
          message: "Invalid file path detected",
        });
      }
      const relativePath = path
        .relative(
          path.join(__dirname, ".."), // backend root
          imagePath,
        )
        .replace(/\\/g, "/");

      updates.image = relativePath;
    }

    if (password) {
      updates.password = await bcrypt.hash(password, 10);
    }

    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }
    res
      .status(200)
      .json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error deleting user" });
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
};
