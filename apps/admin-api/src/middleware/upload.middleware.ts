import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import { mkdirSync } from "fs";
import { randomUUID } from "crypto";

// Get the current file directory in ES Module format
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Set the shared poster upload folder at project root
const uploadFolder = path.resolve(__dirname, "../../../../uploads/posters");

// Create the folder if it does not exist
mkdirSync(uploadFolder, { recursive: true });

// Configure where and how uploaded images are stored
const storage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, uploadFolder);
  },

  // Generate a unique filename for every uploaded poster
  filename: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const uniqueFilename = `${randomUUID()}${extension}`;

    callback(null, uniqueFilename);
  },
});

// Allow only supported image formats
const fileFilter: multer.Options["fileFilter"] = (req, file, callback) => {
  const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];

  if (allowedTypes.includes(file.mimetype)) {
    callback(null, true);
  } else {
    callback(new Error("Only JPEG, PNG, WEBP, and GIF images are allowed."));
  }
};

// Configure Multer with storage, file validation, and size limit
const uploadPoster = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // Maximum 5MB
  },
});

// Export middleware for movie routes
export default uploadPoster;
