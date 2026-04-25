const mongoose = require("mongoose");
const Review = require("../models/Review.model");

// Fixed ID representing "the site itself"
const SITE_TARGET_ID = new mongoose.Types.ObjectId("000000000000000000000000");

const createSiteFeedback = async (req, res) => {
  try {
    const { rating, comment } = req.body;

    if (!rating || !comment) {
      return res.status(400).json({
        success: false,
        message: "Rating and comment are required",
      });
    }

    // Prevent duplicate site feedback per user
    const existing = await Review.findOne({
      reviewer: req.user.id,
      target: SITE_TARGET_ID,
      targetModel: "Site",
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: "You have already submitted feedback",
      });
    }

    const review = await Review.create({
      reviewer: req.user.id,
      target: SITE_TARGET_ID,
      targetModel: "Site",
      rating,
      comment,
    });

    const populated = await review.populate("reviewer", "name image role");

    res.status(201).json({
      success: true,
      data: populated,
      message: "Thank you for your feedback!",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getSiteFeedback = async (req, res) => {
  try {
    const feedback = await Review.find({ targetModel: "Site" })
      .populate("reviewer", "name image role")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: feedback.length,
      data: feedback,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { createSiteFeedback, getSiteFeedback };