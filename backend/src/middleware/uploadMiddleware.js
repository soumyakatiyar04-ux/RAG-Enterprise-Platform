const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Upload Folder Path
const uploadPath = path.join(__dirname, "../../uploads/documents");

// Create Folder
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

// File Storage
const storage = multer.diskStorage({
  destination: uploadPath,

  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

// File Type Check
const fileFilter = (req, file, cb) => {
  const allowedTypes = [".pdf", ".docx", ".txt", ".csv", ".md"];

  const extension = path.extname(file.originalname).toLowerCase();

  if (allowedTypes.includes(extension)) {
    cb(null, true);
  } else {
    cb(new Error("Invalid File Type"));
  }
};

// Multer
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});

const uploadSingle = upload.single("file");
const uploadMultiple = upload.array("files", 10);

module.exports = {
  uploadSingle,
  uploadMultiple,
};
