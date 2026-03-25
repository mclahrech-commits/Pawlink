const express = require("express");
const router = express.Router({ mergeParams: true }); // allows access to :id from veterinarians
const reviewController = require("../controllers/review.controllers");
const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");

// ─── Public ──────────────────────────────────────────────

router.get("/:id/reviews", reviewController.getReviews);

// ─── Authenticated ───────────────────────────────────────

router.post(
  "/:id/reviews",
  auth,
  role("user", "admin"),
  reviewController.createReview,
);

module.exports = router;
