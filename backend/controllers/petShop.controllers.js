const PetShop = require("../models/petShop.model");

const getAllPetShops = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const petShops = await PetShop.find()
      .select("-password")
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await PetShop.countDocuments();

    res.status(200).json({
      success: true,
      data: petShops,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalRecords: total,
        limit: limit,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getPetShopById = async (req, res) => {
  try {
    const petShop = await PetShop.findById(req.params.id).select("-password");
    if (!petShop) {
      return res
        .status(404)
        .json({ success: false, message: "Pet shop not found" });
    }
    res.status(200).json({ success: true, data: petShop });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updatePetShop = async (req, res) => {
  try {
    // Ownership check
    if (req.params.id !== req.user.id.toString() && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Forbidden - You can only update your own shop",
      });
    }

    // Whitelist allowed fields only
    const { shopName, address, licenseNumber, name, bio } = req.body;
    const updates = {};
    if (shopName) updates.shopName = shopName;
    if (address) updates.address = address;
    if (licenseNumber) updates.licenseNumber = licenseNumber;
    if (name) updates.name = name;
    if (bio) updates.bio = bio;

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

    const updatedPetShop = await PetShop.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true },
    ).select("-password");

    if (!updatedPetShop) {
      return res
        .status(404)
        .json({ success: false, message: "Pet shop not found" });
    }
    res.status(200).json({ success: true, data: updatedPetShop });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const deletePetShop = async (req, res) => {
  try {
    const shop = await PetShop.findByIdAndDelete(req.params.id); // ✅ renamed
    if (!shop) {
      return res
        .status(404)
        .json({ success: false, message: "Pet shop not found" });
    }
    res
      .status(200)
      .json({ success: true, message: "Pet shop deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllPetShops,
  getPetShopById,
  updatePetShop,
  deletePetShop,
};
