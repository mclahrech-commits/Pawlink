const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    images: {
      type: [String],
      default: [],
    },
    likes: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "User",
      default: [],
    },
    // to get the count on frontend: post.likes.length
    isPublished: {
      type: Boolean,
      default: true,
    },
    category: {
      type: String,
      enum: ["general", "health", "adoption", "tips", "news"],
      default: "general",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Post", postSchema);
