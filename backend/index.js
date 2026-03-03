const path = require("path");
const { configDotenv } = require("dotenv");
configDotenv({ path: path.join(__dirname, ".env"), override: true });

const express = require("express");
const connectDB = require("./config/db");

const app = express();

connectDB();

app.use(express.json());

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
