const Product = require("../models/product.model");
const PetShop = require("../models/petShop.model");

// GET all products — public
const getAllProducts = async (req, res) => {
  try {
    const { category } = req.query; // optional ?category=food
    const filter = category ? { category } : {};
    const products = await Product.find(filter).populate(
      "owner",
      "name shopName",
    );
    res.status(200).json({ success: true, data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET single product — public
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      "owner",
      "name shopName",
    );
    if (!product)
      return res
        .status(404)
        .json({ success: false, message: "Product not found" });
    res.status(200).json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET all products for admin with owner info
const getAdminProducts = async (req, res) => {
  try {
    const products = await Product.find().populate(
      "owner",
      "name shopName email",
    );
    res.status(200).json({ success: true, data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// CREATE product — petshop only
const createProduct = async (req, res) => {
  try {
    const { name, quantity, description, price, category } = req.body;
    if (!name || !price || quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: "Name, price and quantity are required",
      });
    }

    const image = req.file?.path || null;

    const product = await Product.create({
      name,
      quantity,
      description,
      price,
      category,
      image,
      owner: req.user.id, // always from token
    });

    // Add product to petshop's products array
    await PetShop.findByIdAndUpdate(req.user.id, {
      $push: { products: product._id },
    });

    res.status(201).json({ success: true, data: product });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// UPDATE product — owner only
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product)
      return res
        .status(404)
        .json({ success: false, message: "Product not found" });

    if (product.owner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Forbidden - You can only update your own products",
      });
    }

    const { name, quantity, description, price, category } = req.body;
    const updates = {};
    if (name) updates.name = name;
    if (quantity !== undefined) updates.quantity = quantity;
    if (description) updates.description = description;
    if (price) updates.price = price;
    if (category) updates.category = category;

    const updated = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// DELETE product — owner only
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product)
      return res
        .status(404)
        .json({ success: false, message: "Product not found" });

    if (product.owner.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Forbidden - You can only delete your own products",
      });
    }

    await product.deleteOne();

    // Remove from petshop's products array
    await PetShop.findByIdAndUpdate(product.owner, {
      $pull: { products: product._id },
    });

    res
      .status(200)
      .json({ success: true, message: "Product deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getAdminProducts,
};
