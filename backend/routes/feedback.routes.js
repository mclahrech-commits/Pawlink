const express = require("express");
const router = express.Router();
const feedbackController = require("../controllers/feedback.controller");
const auth = require("../middlewares/auth.middleware");

router.post("/", auth, feedbackController.createSiteFeedback);
router.get("/", feedbackController.getSiteFeedback);

module.exports = router;