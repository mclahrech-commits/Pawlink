const Product = require("../models/product.model");
const PetShop = require("../models/petShop.model");
const { createNotification } = require("../utils/notifications");

//GET ALL PRODUCTS 
const getAllProducts = async (req, res) => {
  try {
    const {
      category,
      species,
      minPrice,
      maxPrice,
      onSale,
      sortBy,
      search,
      page = 1,
      limit = 12,
    } = req.query;

    const filter = { isPublished: true };

    // Filter by category
    if (category && category !== "All") {
      filter.category = category;
    }
   // Filter by owner
if (req.query.owner) {
  filter.owner = req.query.owner;
}
    // Filter by species
    if (species && species !== "All") {
      filter.species = { $in: [species] };
    }

    // Filter products on sale
    if (onSale === "true") {
      filter.discount = { $gt: 0 };
    }

    // Filter by price 
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    // Search by name or description
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    // Sorting
    let sort = { createdAt: -1 };
    if (sortBy === "price_asc") sort = { price: 1 };
    if (sortBy === "price_desc") sort = { price: -1 };
    if (sortBy === "top_rated") sort = { rating: -1 };
    if (sortBy === "most_reviewed") sort = { reviews: -1 }; // reviews is a number

    // Pagination
    const skip = (page - 1) * limit;

    const products = await Product.find(filter)
      .populate("owner", "shopName name")
      .sort(sort)
      .skip(skip)
      .limit(Number(limit));

    const total = await Product.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: Number(page),
      data: products,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET SINGLE PRODUCT 
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      "owner",
      "shopName name"
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

//ADMIN: GET ALL
const getAdminProducts = async (req, res) => {
  try {
    const products = await Product.find().populate(
      "owner",
      "shopName name email"
    );

    res.status(200).json({ success: true, data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// CREATE PRODUCT - Updated for multiple images with proper path handling
const createProduct = async (req, res) => {
  try {
    if (req.user.role !== "petshop") {
      return res.status(403).json({
        success: false,
        message: "Only pet shops can add products",
      });
    }

    const shop = await PetShop.findById(req.user.id);
    if (!shop) {
      return res.status(404).json({
        success: false,
        message: "Pet shop not found",
      });
    }

    const {
      name,
      description,
      price,
      discount,
      category,
      species,
      quantity,
    } = req.body;

    // Store relative paths (e.g., "uploads/products/filename.jpg")
    // req.files.path already contains the relative path from your multer config
    const images = req.files ? req.files.map(file => file.path.replace(/\\/g, '/')) : [];

    const product = await Product.create({
      name,
      description,
      price,
      discount,
      category,
      species: typeof species === 'string' ? JSON.parse(species) : species,
      quantity,
      images,
      owner: req.user.id,
    });

    shop.products.push(product._id);
    await shop.save();
    await createNotification(
      req.user.id,
      "product",
      "Product Created",
      `Your product "${product.name}" has been created successfully.`,
    );

    res.status(201).json({ success: true, data: product });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// UPDATE PRODUCT - Handle image updates if needed
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    if (
      product.owner.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    // If new images are uploaded, add them to existing ones or replace them
    // depending on your logic (here we append to existing)
    let updateData = { ...req.body };
    
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(file => file.path.replace(/\\/g, '/'));
      // Append to existing images or replace? Here's append:
      updateData.images = [...product.images, ...newImages];
      // Or if you want to replace: updateData.images = newImages;
    }

    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    );
    await createNotification(
      req.user.id,
      "product",
      "Product Updated",
      `Your product "${updated.name}" has been updated successfully.`,
    );

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

//  DELETE PRODUCT
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Only owner or admin
    if (
      product.owner.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    await product.deleteOne();

    // Remove from shop
    await PetShop.findByIdAndUpdate(product.owner, {
      $pull: { products: product._id },
    });
    await createNotification(
      req.user.id,
      "product",
      "Product Deleted",
      `Your product "${product.name}" has been deleted successfully.`,
    );

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  getAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct,
};