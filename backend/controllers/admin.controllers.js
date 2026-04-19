const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const Animal = require("../models/Animal.model");
const AdoptionRequest = require("../models/adoptionRequest.model");
const Veterinarian = require("../models/Veterinarian.model");
const PetShop = require("../models/petShop.model");
const { createNotification } = require("../utils/notifications");

// ADMIN LOGIN
const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password are required" });
    }

    const admin = await User.findOne({ email }).select("+password");
    if (!admin) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });
    }

    // ── SECURITY: must be admin role ──
    if (admin.role !== "admin") {
      return res
        .status(403)
        .json({ success: false, message: "Access denied — not an admin" });
    }

    // ── SECURITY: check password ──
    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: admin._id, role: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE },
    );

    res.status(200).json({
      success: true,
      token,
      user: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        image: admin.image || admin.avatar || null,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// USERS
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.status(200).json({ success: true, data: users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const banUser = async (req, res) => {
  try {
    if (req.params.id === String(req.user.id)) {
      return res.status(400).json({
        success: false,
        message: "Admins cannot ban their own account",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isBanned: true },
      { new: true },
    ).select("-password");
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    res.status(200).json({ success: true, message: "User banned", data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const unbanUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isBanned: false },
      { new: true },
    ).select("-password");
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    res
      .status(200)
      .json({ success: true, message: "User unbanned", data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// WARN USER
const warnUser = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res
        .status(400)
        .json({ success: false, message: "Warning message is required" });
    }

    const user = await User.findById(req.params.id);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    user.warnings = user.warnings || [];
    user.warnings.push({
      message,
      issuedBy: req.user.id,
      issuedAt: new Date(),
    });
    await user.save();
    await createNotification(
      user._id,
      "warning",
      "Warning Issued",
      `You have received a warning: ${message}`
    );

    res
      .status(200)
      .json({ success: true, message: "Warning sent successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateUserRole = async (req, res) => {
  try {
    //  Prevent discriminator corruption 
    const current = await User.findById(req.params.id);
    const { role } = req.body;
    
    if (current.role !== role && ["veterinarian","petshop"].includes(current.role)) {
      return res.status(400).json({ 
        success: false, 
        message: "Cannot change role of specialized accounts (vets/petshops)" 
      });
    }
    if (!allowed.includes(role))
      return res.status(400).json({ success: false, message: "Invalid role" });
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true , strict: false }, // strict: false allows updating the discriminator key
    ).select("-password");
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    res.status(200).json({ success: true, data: user });
    await createNotification(
      user._id,
      "role_change",
      "Role Updated",
      `Your account role has been changed to ${role}.`
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    res.status(200).json({ success: true, message: "User deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// LISTINGS
const getAllListings = async (req, res) => {
  try {
    const { status } = req.query; 
    const filter = status ? { listingStatus: status } : {};
    const animals = await Animal.find(filter).populate("owner", "name email");
    res.status(200).json({ success: true, data: animals });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getPendingListings = async (req, res) => {
  try {
    // filters by pending status only
    const animals = await Animal.find({ listingStatus: "pending" }).populate(
      "owner",
      "name email",
    );
    res.status(200).json({ success: true, data: animals });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const approveListing = async (req, res) => {
  try {
    const animal = await Animal.findByIdAndUpdate(
      req.params.id,
      { listingStatus: "approved" },
      { new: true },
    );
    if (!animal)
      return res
        .status(404)
        .json({ success: false, message: "Listing not found" });
      await createNotification(
        animal.owner,
        "listing_approval",
        "Listing Approved",
        `Your listing has been approved.`
      );
    res
      .status(200)
      .json({ success: true, message: "Listing approved", data: animal });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const rejectListing = async (req, res) => {
  try {
    const { rejectionReason } = req.body;

    const animal = await Animal.findByIdAndUpdate(
      req.params.id,
      {
        listingStatus: "rejected",
        rejectionReason: rejectionReason || null,
      },
      { new: true },
    );
    if (!animal)
      return res
        .status(404)
        .json({ success: false, message: "Listing not found" });
      await createNotification(
        animal.owner,
        "listing_rejection",
        "Listing Rejected",
        `Your listing has been rejected.`
      );
    res
      .status(200)
      .json({ success: true, message: "Listing rejected", data: animal });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const forcedDeleteListing = async (req, res) => {
  try {
    const animal = await Animal.findByIdAndDelete(req.params.id);
    if (!animal)
      return res
        .status(404)
        .json({ success: false, message: "Listing not found" });
    res.status(200).json({ success: true, message: "Listing deleted" });
    await createNotification(
      animal.owner,
      "listing_deleted",
      "Listing Deleted",
      `Your listing has been deleted by an administrator.`
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// VETS
const getAllVets = async (req, res) => {
  try {
    const { status } = req.query; // optional ?status=pending/approved/rejected
    const filter = status ? { verificationStatus: status } : {};
    const vets = await Veterinarian.find(filter).select("-password");
    res.status(200).json({ success: true, data: vets });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getPendingVets = async (req, res) => {
  try {
    // Now unambiguous — only truly pending vets, not rejected ones
    const vets = await Veterinarian.find({
      verificationStatus: "pending",
    }).select("-password");
    res.status(200).json({ success: true, data: vets });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const approveVet = async (req, res) => {
  try {
    const vet = await Veterinarian.findByIdAndUpdate(
      req.params.id,
      {
        verified: true,
        verificationStatus: "approved",
        rejectionReason: null,
      },
      { returnDocument: "after", runValidators: true },
    ).select("-password");
    if (!vet)
      return res.status(404).json({ success: false, message: "Vet not found" });
    await createNotification(
      vet._id,
      "vet_approval",
      "Vet Approved",
      `Your veterinarian profile has been approved.`
    );
    res.status(200).json({ success: true, message: "Vet approved", data: vet });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const rejectVet = async (req, res) => {
  try {
    const { rejectionReason } = req.body;
    const vet = await Veterinarian.findByIdAndUpdate(
      req.params.id,
      {
        verified: false,
        verificationStatus: "rejected",
        rejectionReason: rejectionReason || null,
      },
      { returnDocument: "after", runValidators: true },
    ).select("-password");
    if (!vet)
      return res.status(404).json({ success: false, message: "Vet not found" });
      await createNotification(
        vet._id,
        "vet_rejection",
        "Vet Rejected",
        `Your veterinarian profile has been rejected.`
      );
    res.status(200).json({ success: true, message: "Vet rejected", data: vet });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PETSHOPS
const getAllPetShops = async (req, res) => {
  try {
    const { status } = req.query; // optional ?status=pending/approved/rejected
    const filter = status ? { verificationStatus: status } : {};
    const petShops = await PetShop.find(filter).select("-password");
    res.status(200).json({ success: true, data: petShops });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getPendingPetShops = async (req, res) => {
  try {
    const petShops = await PetShop.find({
      verificationStatus: "pending",
    }).select("-password");
    res.status(200).json({ success: true, data: petShops });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const approvePetShop = async (req, res) => {
  try {
    const petShop = await PetShop.findByIdAndUpdate(
      req.params.id,
      {
        verified: true,
        verificationStatus: "approved",
        rejectionReason: null,
      },
      { returnDocument: "after", runValidators: true },
    ).select("-password");
    if (!petShop)
      return res
        .status(404)
        .json({ success: false, message: "Pet shop not found" });
    res
      .status(200)
      .json({ success: true, message: "Pet shop approved", data: petShop });
    await createNotification(
      petShop._id,
      "petshop_approval",
      "Pet Shop Approved",
      `Your pet shop profile has been approved.`
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const rejectPetShop = async (req, res) => {
  try {
    const { rejectionReason } = req.body;
    const petShop = await PetShop.findByIdAndUpdate(
      req.params.id,
      {
        verified: false,
        verificationStatus: "rejected",
        rejectionReason: rejectionReason || null,
      },
      { returnDocument: "after", runValidators: true },
    ).select("-password");
    if (!petShop)
      return res
        .status(404)
        .json({ success: false, message: "Pet shop not found" });
    await createNotification(
      petShop._id,
      "petshop_rejection",
      "Pet Shop Rejected",
      `Your pet shop profile has been rejected.`
    );
    res
      .status(200)
      .json({ success: true, message: "Pet shop rejected", data: petShop });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ANALYTICS
const getAnalytics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalAnimals = await Animal.countDocuments();
    const totalAdoptions = await AdoptionRequest.countDocuments({
      status: "approved",
    });
    const totalVets = await Veterinarian.countDocuments();
    const totalPetShops = await PetShop.countDocuments();

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalAnimals,
        totalAdoptions,
        totalVets,
        totalPetShops,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getAdoptionStats = async (req, res) => {
  try {
    const pending = await AdoptionRequest.countDocuments({ status: "pending" });
    const approved = await AdoptionRequest.countDocuments({
      status: "approved",
    });
    const rejected = await AdoptionRequest.countDocuments({
      status: "rejected",
    });
    res
      .status(200)
      .json({ success: true, data: { pending, approved, rejected } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getVetStats = async (req, res) => {
  try {
    const total = await Veterinarian.countDocuments();
    const verified = await Veterinarian.countDocuments({
      verificationStatus: "approved",
    });
    const pending = await Veterinarian.countDocuments({
      verificationStatus: "pending",
    });
    const rejected = await Veterinarian.countDocuments({
      verificationStatus: "rejected",
    });
    res
      .status(200)
      .json({ success: true, data: { total, verified, pending, rejected } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getPetShopStats = async (req, res) => {
  try {
    const total = await PetShop.countDocuments();
    const verified = await PetShop.countDocuments({
      verificationStatus: "approved",
    });
    const pending = await PetShop.countDocuments({
      verificationStatus: "pending",
    });
    const rejected = await PetShop.countDocuments({
      verificationStatus: "rejected",
    });
    res
      .status(200)
      .json({ success: true, data: { total, verified, pending, rejected } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getUserStats = async (req, res) => {
  try {
    const total = await User.countDocuments();
    const banned = await User.countDocuments({ isBanned: true });
    const admins = await User.countDocuments({ role: "admin" });
    const vets = await User.countDocuments({ role: "veterinarian" });
    const petshops = await User.countDocuments({ role: "petshop" });
    const regularUsers = await User.countDocuments({ role: "user" });
    res.status(200).json({
      success: true,
      data: { total, banned, admins, vets, petshops, regularUsers },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  adminLogin,
  getAllUsers,
  getUserById,
  banUser,
  unbanUser,
  updateUserRole,
  deleteUser,
  getAllListings,
  getPendingListings,
  approveListing,
  rejectListing,
  forcedDeleteListing,
  getAllVets,
  getPendingVets,
  approveVet,
  rejectVet,
  getAnalytics,
  getAdoptionStats,
  getVetStats,
  getUserStats,
  getAllPetShops,
  getPendingPetShops,
  approvePetShop,
  rejectPetShop,
  getPetShopStats,
  warnUser,
};
