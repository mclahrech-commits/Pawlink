const express = require("express");
const router = express.Router({ mergeParams: true });
const reviewController = require("../controllers/review.controllers");
const auth = require("../middlewares/auth.middleware");

// GET /api/veterinarians/:id/reviews — public
router.get("/", reviewController.getReviews);

// POST /api/veterinarians/:id/reviews — authenticated users only
router.post("/", auth, reviewController.createReview);

module.exports = router;
