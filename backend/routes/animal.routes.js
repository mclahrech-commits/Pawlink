const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth.middleware");
const checkRole = require("../middlewares/role.middleware");
const createUploader = require("../middlewares/upload.middleware");

const upload = createUploader("animals");

const {
  getAllAnimals,
  getAnimalById,
  createAnimal,
  updateAnimal,
  deleteAnimal,
  getAnimalStats,
  getPendingApproval,
  createAdoptionRequest,
  getMyRequests,
  updateRequestStatus,  // <-- ADD THIS
  getPetRequests,       // <-- ADD THIS
} = require("../controllers/animal.controllers");

// ==================== PUBLIC ROUTES ====================
router.get("/", getAllAnimals);
router.get("/stats", getAnimalStats);

// Must come before /:id to avoid route matching conflict
router.get("/my-requests", auth, getMyRequests);
router.get("/pet-requests", auth, getPetRequests);
router.post("/:petId/adopt", auth, createAdoptionRequest);
router.patch("/requests/:requestId/status", auth, updateRequestStatus);
router.get("/:id", getAnimalById);
// ==================== PROTECTED ROUTES ====================
router.get(
  "/pending-approval",
  auth,
  checkRole("veterinarian", "admin"),
  getPendingApproval,
);
router.post(
  "/",
  auth,
  checkRole("user", "veterinarian", "petshop", "admin"),
  upload.single("image"),
  createAnimal,
);
router.put(
  "/:id",
  auth,
  checkRole("user", "veterinarian", "petshop", "admin"),
  updateAnimal,
);
router.delete(
  "/:id",
  auth,
  checkRole("user", "veterinarian", "petshop", "admin"),
  deleteAnimal,
);

module.exports = router;
