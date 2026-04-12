const express = require("express");
const router = express.Router();
const productController = require("../controllers/product.controllers");
const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");
const createUploader = require("../middlewares/upload.middleware");
const reviewController = require("../controllers/review.controllers");
const uploadProduct = createUploader("products");

// Public
router.get("/", productController.getAllProducts)
router.get("/:id/reviews", reviewController.getProductReviews) 
router.get("/:id", productController.getProductById)
router.post("/:id/reviews", auth, reviewController.createProductReview)

// Petshop only
// Change from single to array upload (max 5 images)
router.post(
  "/",
  auth,
  role("petshop"),
  uploadProduct.array("images", 5), // Allow up to 5 images
  productController.createProduct,
);
router.put(
  "/:id",
  auth,
  role("petshop", "admin"),
  uploadProduct.array("images", 5),
  productController.updateProduct,
);
router.delete(
  "/:id",
  auth,
  role("petshop", "admin"),
  productController.deleteProduct,
);
// Add this line
router.get(
  "/admin/all",
  auth,
  role("admin"),
  productController.getAdminProducts,
);
module.exports = router;
