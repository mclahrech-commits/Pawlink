const Review = require("../models/Review.model");
const Veterinarian = require("../models/Veterinarian.model");

// GET Reviews for a veterinarian
const getReviews = async (req, res) => {
  try {
    const vetId = req.params.id;

    // Find all reviews for this veterinarian
    const reviews = await Review.find({
      target: vetId,
      targetModel: "Veterinarian",
    }).populate("reviewer", "name image");

    res.status(200).json({ success: true, data: reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// CREATE a review for a veterinarian
const createReview = async (req, res) => {
  try {
    const vetId = req.params.id;
    const { rating, comment } = req.body;

    if (!rating || !comment) {
      return res
        .status(400)
        .json({ success: false, message: "Rating and comment are required" });
    }

    const vet = await Veterinarian.findById(vetId);
    if (!vet || vet.verificationStatus !== "approved") {
      return res.status(404).json({
        success: false,
        message: "Veterinarian not found or not approved",
      });
    }

    // Check if user already reviewed this vet
    const existing = await Review.findOne({
      reviewer: req.user.id,
      target: vetId,
      targetModel: "Veterinarian",
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: "You have already reviewed this veterinarian",
      });
    }

    // Create review
    const review = await Review.create({
      reviewer: req.user.id,
      target: vetId,
      targetModel: "Veterinarian",
      rating,
      comment,
    });

    // Recalculate vet rating
    const allReviews = await Review.find({
      target: vetId,
      targetModel: "Veterinarian",
    });
    const total = allReviews.length;
    const sum = allReviews.reduce((acc, r) => acc + r.rating, 0);
    vet.rating = parseFloat((sum / total).toFixed(2));
    vet.totalReviews = total;
    await vet.save();

    const populated = await review.populate("reviewer", "name image");
    res.status(201).json({ success: true, data: review });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
// GET Reviews for a product
const getProductReviews = async (req, res) => {
  try {
    const reviews = await Review.find({
      target: req.params.id,
      targetModel: "Product",
    }).populate("reviewer", "name image")
    res.status(200).json({ success: true, data: reviews })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// CREATE a review for a product
const createProductReview = async (req, res) => {
  try {
    const { rating, comment } = req.body
    if (!rating || !comment) {
      return res.status(400).json({ success: false, message: "Rating and comment are required" })
    }

    const existing = await Review.findOne({
      reviewer: req.user.id,
      target: req.params.id,
      targetModel: "Product",
    })
    if (existing) {
      return res.status(400).json({ success: false, message: "You already reviewed this product" })
    }

    const review = await Review.create({
      reviewer: req.user.id,
      target: req.params.id,
      targetModel: "Product",
      rating,
      comment,
    })
    const Product = require("../models/product.model")
const allReviews = await Review.find({ target: req.params.id, targetModel: "Product" })
const total = allReviews.length
const sum = allReviews.reduce((acc, r) => acc + r.rating, 0)
await Product.findByIdAndUpdate(req.params.id, {
  rating: parseFloat((sum / total).toFixed(1)),
  reviews: total
})

    const populated = await review.populate("reviewer", "name image")
    res.status(201).json({ success: true, data: populated })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}
module.exports = {
  getReviews,
  createReview,
  getProductReviews,  
  createProductReview
};
