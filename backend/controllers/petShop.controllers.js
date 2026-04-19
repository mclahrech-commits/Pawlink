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
    const {
      shopName,
      address,
      licenseNumber,
      name,
      bio,
      phone,
      telegram,
      cardNumber,
      cardExpiry,
      cardCvv,
      cardHolderName,
    } = req.body;
    const updates = {};
    if (shopName) updates.shopName = shopName;
    if (address) updates.address = address;
    if (licenseNumber) updates.licenseNumber = licenseNumber;
    if (name) updates.name = name;
    if (bio) updates.bio = bio;
    if (typeof phone === "string") updates.phone = phone.trim();
    if (typeof telegram === "string") updates.telegram = telegram.trim();
    if (typeof cardNumber === "string") updates.cardNumber = cardNumber.trim();
    if (typeof cardExpiry === "string") updates.cardExpiry = cardExpiry.trim();
    if (typeof cardCvv === "string") updates.cardCvv = cardCvv.trim();
    if (typeof cardHolderName === "string")
      updates.cardHolderName = cardHolderName.trim();

    const toRelativePath = (absolutePath) => {
      const path = require("path");
      return path
        .relative(path.join(__dirname, ".."), absolutePath)
        .replace(/\\/g, "/");
    };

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
      updates.image = toRelativePath(imagePath);
    }

    // ID/business docs upload support for shop profile verification.
    if (req.files?.identificationDocument?.[0]) {
      updates.ownershipProof = toRelativePath(
        req.files.identificationDocument[0].path,
      );
    }
    if (req.files?.ownershipProof?.[0]) {
      updates.ownershipProof = toRelativePath(req.files.ownershipProof[0].path);
    }
    if (req.files?.businessLicense?.[0]) {
      updates.businessLicense = toRelativePath(
        req.files.businessLicense[0].path,
      );
    }
    if (req.files?.businessRegistration?.[0]) {
      updates.businessRegistration = toRelativePath(
        req.files.businessRegistration[0].path,
      );
    }
    if (req.files?.licenseCertificate?.[0]) {
      updates.businessLicense = toRelativePath(
        req.files.licenseCertificate[0].path,
      );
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
