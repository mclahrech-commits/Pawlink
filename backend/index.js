const path = require("path");
const { configDotenv } = require("dotenv");
configDotenv({ path: path.join(__dirname, ".env"), override: true });

const express = require("express");
const connectDB = require("./config/db");

const userRoutes = require("./routes/user.routes");
const animalRoutes = require("./routes/animal.routes");
const petShopRoutes = require("./routes/petShop.routes");
const veterinarianRoutes = require("./routes/veterinarian.routes");
const adoptionRequestRoutes = require("./routes/adoptionRequest.routes");

const app = express();

connectDB();

app.use(express.json());

app.use("/api/animals", animalRoutes);
app.use("/api/users", userRoutes);
app.use("/api/petshops", petShopRoutes);
app.use("/api/veterinarians", veterinarianRoutes);
app.use("/api/adoption-requests", adoptionRequestRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
