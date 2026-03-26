const express = require("express");
const router = express.Router();
const userController = require("../controllers/user.controllers");
const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");
const favouritesController = require("../controllers/favourites.controllers");
const wishlistController = require("../controllers/wishlist.controllers");
const cartController = require("../controllers/cart.controllers");
const createUploader = require("../middlewares/upload.middleware");



router.get("/", auth, role("admin"), userController.getAllUsers);

// CART — only regular users
router.get("/:id/cart", auth, role("user"), cartController.getCart);
router.post("/:id/cart", auth, role("user"), cartController.addToCart);
router.put(
  "/:id/cart/:productId",
  auth,
  role("user"),
  cartController.updateCartItem,
);
router.delete(
  "/:id/cart/:productId",
  auth,
  role("user"),
  cartController.removeFromCart,
);
router.delete("/:id/cart", auth, role("user"), cartController.clearCart);

// WISHLIST — only regular users
router.get("/:id/wishlist", auth, role("user"), wishlistController.getWishlist);
router.post(
  "/:id/wishlist",
  auth,
  role("user"),
  wishlistController.addToWishlist,
);
router.delete(
  "/:id/wishlist/:productId",
  auth,
  role("user"),
  wishlistController.removeFromWishlist,
);

// FAVOURITES — Animals
router.get(
  "/:id/favourites/animals",
  auth,
  favouritesController.getFavouriteAnimals,
);
router.post(
  "/:id/favourites/animals",
  auth,
  favouritesController.addFavouriteAnimal,
);
router.delete(
  "/:id/favourites/animals/:animalId",
  auth,
  favouritesController.removeFavouriteAnimal,
);

// FAVOURITES — Posts
router.get(
  "/:id/favourites/posts",
  auth,
  favouritesController.getFavouritePosts,
);
router.post(
  "/:id/favourites/posts",
  auth,
  favouritesController.addFavouritePost,
);
router.delete(
  "/:id/favourites/posts/:postId",
  auth,
  favouritesController.removeFavouritePost,
);

// FAVOURITES — Vets
router.get(
  "/:id/favourites/vets",
  auth,
  role("user"),
  favouritesController.getFavouriteVets,
);
router.post(
  "/:id/favourites/vets",
  auth,
  role("user"),
  favouritesController.addFavouriteVet,
);
router.delete(
  "/:id/favourites/vets/:vetId",
  auth,
  role("user"),
  favouritesController.removeFavouriteVet,
);

// FAVOURITES — PetShops
router.get(
  "/:id/favourites/petshops",
  auth,
  role("user"),
  favouritesController.getFavouritePetShops,
);
router.post(
  "/:id/favourites/petshops",
  auth,
  role("user"),
  favouritesController.addFavouritePetShop,
);
router.delete(
  "/:id/favourites/petshops/:petShopId",
  auth,
  role("user"),
  favouritesController.removeFavouritePetShop,
);

router.get("/:id", auth, userController.getUserById);
const upload = createUploader("users");
router.put(
  "/:id",
  auth,
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "idFile", maxCount: 1 },
  ]),
  userController.updateUser
);
router.delete("/:id", auth, role("admin"), userController.deleteUser);

module.exports = router;
