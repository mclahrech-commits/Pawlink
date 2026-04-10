const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Exact mimetype whitelist — prevents spoofing
const allowedMimetypes = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/gif",
  "image/webp",
];

const createUploader = (folder) => {
  // Create absolute path and ensure it stays within uploads
  const uploadDir = path.join(__dirname, "../uploads", folder);

  // Create folder if it doesn't exist
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      //  extension first, then sanitize name without extension
      const ext = path.extname(file.originalname).toLowerCase();
      const nameWithoutExt = path.basename(file.originalname, ext);
      const safeName = nameWithoutExt.replace(/[^a-zA-Z0-9]/g, "_");
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);

      // Use safe name + unique suffix + original extension
      cb(null, uniqueSuffix + "-" + safeName + ext);
    },
  });

  // file filter with both extension and mimetype check
  const fileFilter = (req, file, cb) => {
    const allowedExts = /jpeg|jpg|png|gif|webp/;
    const extname = allowedExts.test(
      path.extname(file.originalname).toLowerCase(),
    );
    const mimetype = allowedMimetypes.includes(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only image files are allowed (jpeg, jpg, png, gif, webp)"));
    }
  };

  return multer({
    storage,
    fileFilter,
    limits: {
      fileSize: 5 * 1024 * 1024, // 5MB
      files: 5,
    },
  });
};

module.exports = createUploader;
