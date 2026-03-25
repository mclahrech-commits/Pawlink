const User = require("../models/user.model");
const Animal = require("../models/Animal.model");
const AdoptionRequest = require("../models/adoptionRequest.model");
const Veterinarian = require("../models/Veterinarian.model");
const PetShop = require("../models/petShop.model");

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

const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    const allowed = ["user", "admin", "veterinarian", "petshop"];
    if (!allowed.includes(role))
      return res.status(400).json({ success: false, message: "Invalid role" });
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true },
    ).select("-password");
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    res.status(200).json({ success: true, data: user });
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
    const { status } = req.query; // optional ?status=pending/approved/rejected
    const filter = status ? { listingStatus: status } : {};
    const animals = await Animal.find(filter).populate("owner", "name email");
    res.status(200).json({ success: true, data: animals });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getPendingListings = async (req, res) => {
  try {
    // Now clearly filters by pending status only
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
      { verified: true, verificationStatus: "approved" },
      { new: true },
    ).select("-password");
    if (!vet)
      return res.status(404).json({ success: false, message: "Vet not found" });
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
      { new: true },
    ).select("-password");
    if (!vet)
      return res.status(404).json({ success: false, message: "Vet not found" });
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
      { verified: true, verificationStatus: "approved" },
      { new: true },
    ).select("-password");
    if (!petShop)
      return res
        .status(404)
        .json({ success: false, message: "Pet shop not found" });
    res
      .status(200)
      .json({ success: true, message: "Pet shop approved", data: petShop });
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
      { new: true },
    ).select("-password");
    if (!petShop)
      return res
        .status(404)
        .json({ success: false, message: "Pet shop not found" });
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
};
