const Post = require("../models/Post.model");
const User = require("../models/user.model");
const { createNotification } = require("../utils/notifications");

// GET all posts — public
const getAllPosts = async (req, res) => {
  try {
    const { category } = req.query; // optional ?category=health
    const filter = category ? { category, isPublished: true } : { isPublished: true };
    const posts = await Post.find(filter)
      .populate("owner", "name image role")
      .sort({ createdAt: -1 }); 
    res.status(200).json({ success: true, data: posts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET single post — public
const getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate("owner", "name image role");
    if (!post) return res.status(404).json({ success: false, message: "Post not found" });
    res.status(200).json({ success: true, data: post });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// CREATE post — all authenticated users
const createPost = async (req, res) => {
  try {
    const { title, content, category } = req.body;
    if (!title || !content) {
      return res.status(400).json({ success: false, message: "Title and content are required" });
    }

    const images = req.files?.map((f) => f.path) || [];

    const post = await Post.create({
      title,
      content,
      category,
      images,
      owner: req.user.id, 
    });

    // Add post to user's posts array
    await User.findByIdAndUpdate(req.user.id, {
      $push: { posts: post._id }
    });
    await createNotification(
      req.user.id,
      "post",
      "Post Created",
      `Your post "${post.title}" has been created successfully.`,
    );

    res.status(201).json({ success: true, data: post });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// UPDATE post — owner only
const updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: "Post not found" });

    // Ownership check
    if (post.owner.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Forbidden - You can only update your own posts" });
    }

    const { title, content, category } = req.body;
    const updates = {};
    if (title) updates.title = title;
    if (content) updates.content = content;
    if (category) updates.category = category;

    const updated = await Post.findByIdAndUpdate(req.params.id, updates, {
      new: true, runValidators: true
    });
    await createNotification(
      req.user.id,
      "post",
      "Post Updated",
      `Your post "${updated.title}" has been updated successfully.`,
    );
    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// DELETE post — owner or admin
const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: "Post not found" });

    if (post.owner.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Forbidden - You can only delete your own posts" });
    }

    await post.deleteOne();

    // Remove post from user's posts array
    await User.findByIdAndUpdate(req.user.id, {
      $pull: { posts: post._id }
    });
    await createNotification(
      req.user.id,
      "post",
      "Post Deleted",
      `Your post "${post.title}" has been deleted successfully.`,
    );
    res.status(200).json({ success: true, message: "Post deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// LIKE / UNLIKE post — toggle
const likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: "Post not found" });

    const alreadyLiked = post.likes.includes(req.user.id);

    if (alreadyLiked) {
      // Unlike
      post.likes = post.likes.filter((id) => id.toString() !== req.user.id);
      await post.save();
      return res.status(200).json({ success: true, message: "Post unliked", likes: post.likes.length });
    } else {
      // Like
      post.likes.push(req.user.id);
      await post.save();
      return res.status(200).json({ success: true, message: "Post liked", likes: post.likes.length });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  likePost,
};