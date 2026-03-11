const express = require("express");
const router = express.Router();
const userController = require("../controllers/user.controllers");
const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");

router.get("/", auth, role("admin"), userController.getAllUsers);
router.get("/:id", auth, userController.getUserById);
router.put("/:id", auth, userController.updateUser);
router.delete("/:id", auth, role("admin"), userController.deleteUser);

module.exports = router;
