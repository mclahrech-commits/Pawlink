const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth.middleware");
const { trackProfileVisit, getVisitStats } = require("../controllers/analytics.controller");

// Track a visit to a shop profile (public, but auth recommended to prevent spam)
router.post("/visit/:shopId", auth, trackProfileVisit);

// Get own visit stats (shop owner only)
router.get("/my-stats", auth, getVisitStats);

module.exports = router;