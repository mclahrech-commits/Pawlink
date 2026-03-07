const express = require("express");
const router = express.Router();
const adoptionRequestController = require("../controllers/adoptionRequest.controllers");

router.get("/", adoptionRequestController.getAllAdoptionRequests);
router.get("/:id", adoptionRequestController.getAdoptionRequestById);
router.post("/", adoptionRequestController.createAdoptionRequest);
router.put("/:id/approve", adoptionRequestController.approveAdoptionRequest);
router.put("/:id/reject", adoptionRequestController.rejectAdoptionRequest);

module.exports = router;
