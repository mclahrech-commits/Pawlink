const express = require("express");
const router = express.Router();
const petShopController = require("../controllers/petShop.controllers");
const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");
const createUploader = require("../middlewares/upload.middleware");
const uploadShop = createUploader("users");

router.get("/", petShopController.getAllPetShops);
router.get("/:id", petShopController.getPetShopById);
router.put(
  "/:id",
  auth,
  role("petshop", "admin"),
  uploadShop.fields([{ name: "image", maxCount: 1 }]),
  petShopController.updatePetShop,
);

router.delete("/:id", auth, role("admin"), petShopController.deletePetShop);

module.exports = router;
