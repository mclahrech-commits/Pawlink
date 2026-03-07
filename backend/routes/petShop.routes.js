const express = require("express");
const router = express.Router();
const petShopController = require("../controllers/petShop.controllers");

router.get("/", petShopController.getAllPetShops);
router.get("/:id", petShopController.getPetShopById);
router.post("/", petShopController.createPetShop);
router.put("/:id", petShopController.updatePetShop);
router.delete("/:id", petShopController.deletePetShop);

module.exports = router;