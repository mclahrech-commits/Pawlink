const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Exact mimetype whitelist — more secure than regex
const allowedMimetypes = ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp"];

// File filter — checks both extension AND mimetype
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedMimetypes.includes(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error("Only image files are allowed (jpeg, jpg, png, gif, webp)"));
  }
};

// Dynamic uploader — pass folder name to create separate upload directories
const createUploader = (folder) => {
  const uploadDir = `uploads/${folder}`;

  // Create folder if it doesn't exist
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      // Unique filename to prevent overwrites
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, uniqueSuffix + ext);
    },
  });

  return multer({
    storage,
    fileFilter,
    limits: {
      fileSize: 5 * 1024 * 1024, // 5MB max
      files: 5, // max 5 files
    },
  });
};

module.exports = createUploader;