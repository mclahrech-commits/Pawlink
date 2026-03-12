const express = require("express");
const router = express.Router();
const animalController = require("../controllers/animal.controllers");
const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");

router.get("/", animalController.getAllAnimals); // public
router.get("/:id", animalController.getAnimalById); // public
router.post(
  "/",
  auth,
  role("petshop", "veterinarian"),
  animalController.createAnimal,
);
router.put("/:id", auth, animalController.updateAnimal);

router.delete("/:id", auth, animalController.deleteAnimal);

module.exports = router;
