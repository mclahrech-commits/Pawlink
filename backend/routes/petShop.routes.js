const express = require("express");
const router = express.Router();
const petShopController = require("../controllers/petShop.controllers");
const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");
const reviewRoutes = require("./review.routes");
const createUploader = require("../middlewares/upload.middleware");
const uploadShop = createUploader("users", { allowDocuments: true });

router.get("/", petShopController.getAllPetShops);
router.get("/:id", petShopController.getPetShopById);
router.use("/:id/reviews", reviewRoutes);
router.put(
  "/:id",
  auth,
  role("petshop", "admin"),
  uploadShop.fields([
    { name: "image", maxCount: 1 },
    { name: "identificationDocument", maxCount: 1 },
    { name: "businessLicense", maxCount: 1 },
    { name: "businessRegistration", maxCount: 1 },
    { name: "ownershipProof", maxCount: 1 },
    { name: "taxIdentificationNumber", maxCount: 1 },
    // Kept for compatibility with shared EditProfile uploader field naming.
    { name: "licenseCertificate", maxCount: 1 },
  ]),
  petShopController.updatePetShop,
);

router.delete("/:id", auth, role("admin"), petShopController.deletePetShop);

module.exports = router;
