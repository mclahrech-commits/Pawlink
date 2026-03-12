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

const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/user.routes");
const animalRoutes = require("./routes/animal.routes");
const petShopRoutes = require("./routes/petShop.routes");
const veterinarianRoutes = require("./routes/veterinarian.routes");
const adoptionRequestRoutes = require("./routes/adoptionRequest.routes");
const adminRoutes = require("./routes/admin.routes");

const app = express();

connectDB();

app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:3000"],
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(passport.initialize());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/auth", authRoutes);
app.use("/api/animals", animalRoutes);
app.use("/api/users", userRoutes);
app.use("/api/petshops", petShopRoutes);
app.use("/api/veterinarians", veterinarianRoutes);
app.use("/api/adoption-requests", adoptionRequestRoutes);
app.use("/api/admin", adminRoutes);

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
