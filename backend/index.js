const path = require("path");
const { configDotenv } = require("dotenv");
configDotenv({ path: path.join(__dirname, ".env"), override: true });

const express = require("express");
const cors = require("cors");
const passport = require("passport");
const connectDB = require("./config/db");

require("./config/passport");

// Register all Mongoose discriminators
require("./models/RegisteredUser.model");
require("./models/Veterinarian.model");
require("./models/petShop.model");
require("./models/admin.model");

const multer = require("multer");

const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/user.routes");
const animalRoutes = require("./routes/animal.routes");
const petShopRoutes = require("./routes/petShop.routes");
const veterinarianRoutes = require("./routes/veterinarian.routes");
const adminRoutes = require("./routes/admin.routes");
const postRoutes = require("./routes/post.routes");
const productRoutes = require("./routes/product.routes");
const orderRoutes = require("./routes/order.routes");
const cartRoutes = require("./routes/cart.routes");
const wishlistRoutes = require("./routes/wishlist.routes");
const notificationRoutes = require("./routes/notification.routes");
const reportRoutes = require("./routes/report.routes");
const app = express();

connectDB();

app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:3000"],
    credentials: true,
  }),
);
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(passport.initialize());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
const adoptionRequestRoutes = require('./routes/adoptionRequest.routes');
app.use('/api/adoption-requests', adoptionRequestRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/animals", animalRoutes);
app.use("/api/users", userRoutes);
app.use("/api/petshops", petShopRoutes);
app.use("/api/veterinarians", veterinarianRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/analytics", require("./routes/analytics.routes"));
app.use("/api/feedback", require("./routes/feedback.routes")); 

// Multer specific error handler
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res
        .status(400)
        .json({ success: false, message: "File too large — max 5MB" });
    }
    if (err.code === "LIMIT_FILE_COUNT") {
      return res
        .status(400)
        .json({ success: false, message: "Too many files — max 5" });
    }
    return res.status(400).json({ success: false, message: err.message });
  }
  next(err);
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "Something went wrong!",
    error: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
