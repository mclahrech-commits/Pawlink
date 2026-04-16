const express = require("express");
const router = express.Router();
const adoptionRequestController = require("../controllers/adoptionRequest.controllers");
const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");

router.get(
  "/my-requests",
  auth,
  adoptionRequestController.getMyAdoptionRequests,
);
router.get(
  "/",
  auth,
  role("admin", "petshop"),
  adoptionRequestController.getAllAdoptionRequests,
);
router.get(
  "/:id",
  auth,
  role("admin", "petshop"),
  adoptionRequestController.getAdoptionRequestById,
);
router.delete('/:id', auth, adoptionRequestController.deleteAdoptionRequest);
router.post("/", auth, adoptionRequestController.createAdoptionRequest);
router.put(
  "/:id/approve",
  auth,
  role("petshop"),
  adoptionRequestController.approveAdoptionRequest,
);
router.put(
  "/:id/reject",
  auth,
  role("petshop"),
  adoptionRequestController.rejectAdoptionRequest,
);

module.exports = router;
