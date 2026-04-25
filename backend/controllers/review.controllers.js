const Review = require("../models/Review.model");
const Veterinarian = require("../models/Veterinarian.model");
const PetShop = require("../models/petShop.model");
const User = require("../models/user.model"); // ← add this
const { createNotification } = require("../utils/notifications");

const getTargetType = (req) => {
  if (req.baseUrl.includes("/petshops")) return "PetShop";
  return "Veterinarian";
};

// Helper: fetch reviewer name from the correct collection
const getReviewerName = async (id, role) => {
  try {
    let doc;
    const r = String(role).toLowerCase();
    if (r === "veterinarian" || r === "vet") {
      doc = await Veterinarian.findById(id).select("name");
    } else if (r === "petshop") {
      doc = await PetShop.findById(id).select("name");
    } else {
      doc = await User.findById(id).select("name");
    }
    return doc?.name || "Someone";
  } catch (e) {
    return "Someone";
  }
};

const getReviews = async (req, res) => {
  try {
    const targetId = req.params.id;
    const targetModel = getTargetType(req);

    const reviews = await Review.find({
      target: targetId,
      targetModel,
    }).populate("reviewer", "name image role");

    res.status(200).json({ success: true, data: reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createReview = async (req, res) => {
  try {
    const targetId = req.params.id;
    const { rating, comment } = req.body;
    const targetModel = getTargetType(req);

    if (!rating || !comment) {
      return res
        .status(400)
        .json({ success: false, message: "Rating and comment are required" });
    }

    const target = await (targetModel === "PetShop"
      ? PetShop.findById(targetId)
      : Veterinarian.findById(targetId));

    if (!target || target.verificationStatus !== "approved") {
      return res.status(404).json({
        success: false,
        message: `${targetModel} not found or not approved`,
      });
    }

    const existing = await Review.findOne({
      reviewer: req.user.id,
      target: targetId,
      targetModel,
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: `You have already reviewed this ${targetModel.toLowerCase()}`,
      });
    }

    const review = await Review.create({
      reviewer: req.user.id,
      target: targetId,
      targetModel,
      rating,
      comment,
    });

    const allReviews = await Review.find({
      target: targetId,
      targetModel,
    });
    const total = allReviews.length;
    const sum = allReviews.reduce((acc, r) => acc + r.rating, 0);
    target.rating = parseFloat((sum / total).toFixed(2));
    target.totalReviews = total;
    await target.save();

    const reviewerName = await getReviewerName(req.user.id, req.user.role);

    await createNotification(
      target._id,
      "review",
      "new review",
      `${reviewerName} has rated you.`,
    );

    const populated = await review.populate("reviewer", "name image role");
    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getProductReviews = async (req, res) => {
  try {
    const reviews = await Review.find({
      target: req.params.id,
      targetModel: "Product",
    }).populate("reviewer", "name image role");
    res.status(200).json({ success: true, data: reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createProductReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    if (!rating || !comment) {
      return res
        .status(400)
        .json({ success: false, message: "Rating and comment are required" });
    }

    const existing = await Review.findOne({
      reviewer: req.user.id,
      target: req.params.id,
      targetModel: "Product",
    });
    if (existing) {
      return res
        .status(400)
        .json({ success: false, message: "You already reviewed this product" });
    }

    const review = await Review.create({
      reviewer: req.user.id,
      target: req.params.id,
      targetModel: "Product",
      rating,
      comment,
    });

    const Product = require("../models/product.model");
    const allReviews = await Review.find({
      target: req.params.id,
      targetModel: "Product",
    });
    const total = allReviews.length;
    const sum = allReviews.reduce((acc, r) => acc + r.rating, 0);
    await Product.findByIdAndUpdate(req.params.id, {
      rating: parseFloat((sum / total).toFixed(1)),
      reviews: total,
    });

    const product = await Product.findById(req.params.id).select("owner");
    const reviewerName = await getReviewerName(req.user.id, req.user.role);

    if (product?.owner) {
      await createNotification(
        product.owner,
        "review",
        "New Product Review",
        `${reviewerName} has rated your product.`,
      );
    }

    const populated = await review.populate("reviewer", "name image role");
    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getReviews,
  createReview,
  getProductReviews,
  createProductReview,
};