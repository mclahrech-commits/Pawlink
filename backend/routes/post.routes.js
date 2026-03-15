const express = require("express");
const router = express.Router();
const postController = require("../controllers/post.controllers");
const auth = require("../middlewares/auth.middleware");
const createUploader = require("../middlewares/upload.middleware");

const uploadPost = createUploader("posts");

// Public
router.get("/", postController.getAllPosts);

// Authenticated
router.post(
  "/",
  auth,
  uploadPost.array("images", 5),
  postController.createPost,
);
router.put("/:id/like", auth, postController.likePost);
router.get("/:id", postController.getPostById);
router.put("/:id", auth, postController.updatePost);
router.delete("/:id", auth, postController.deletePost);

module.exports = router;
