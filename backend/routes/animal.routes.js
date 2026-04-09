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
  getPetRequests,             
  updateRequestStatus,
} = require("../controllers/animal.controllers");

// ==================== PUBLIC ROUTES ====================
router.get("/", getAllAnimals);
router.get("/stats", getAnimalStats);
router.get("/:id", getAnimalById);

router.get("/my-requests", auth, getMyRequests);           
router.post("/:petId/adopt", auth, createAdoptionRequest); 
// ==================== PROTECTED ROUTES ====================
router.get("/pending-approval", auth, checkRole("veterinarian", "admin"), getPendingApproval);
router.post("/", auth, checkRole("shelter", "veterinarian", "admin"), upload.single("image"), createAnimal);
router.put("/:id", auth, checkRole("shelter", "veterinarian", "admin"), updateAnimal);
router.delete("/:id", auth, checkRole("shelter", "veterinarian", "admin"), deleteAnimal);

module.exports = router;