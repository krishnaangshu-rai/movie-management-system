import express, {
  type Express,
  type Request,
  type Response,
  type NextFunction,
} from "express";

import multer from "multer";
import movieRouter from "./movies/movie.router.js";
import authRouter from "./auth/auth.router.js";
import path from "path";
import { fileURLToPath } from "url";

// Create an Express application
const app: Express = express();

// Get the current directory in ES Module format
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Locate the shared uploads folder at project root
const uploadsFolder = path.resolve(__dirname, "../../../uploads");

// Serve uploaded images through the /uploads URL
app.use("/uploads", express.static(uploadsFolder));

// Hide Express technology information
app.disable("x-powered-by");

// Allow JSON requests with a maximum body size of 10KB
app.use(express.json({ limit: "10kb" }));

// Connect movie routes under /api/movies
app.use("/api/movies", movieRouter);

// Connect authentication routes under /api/auth
app.use("/api/auth", authRouter);

// Handle requests to the root URL
app.get("/", (req, res) => {
  res.send("Welcome to Movie Management Admin API");
});

// Centralized error handler
app.use((error: unknown, req: Request, res: Response, next: NextFunction) => {
  // Handle Multer upload errors
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      res.status(413).json({
        message: "Poster image is too large. Maximum file size is 5MB.",
      });
      return;
    }

    if (error.code === "LIMIT_UNEXPECTED_FILE") {
      res.status(400).json({
        message: "Unexpected file field. Use the poster field.",
      });
      return;
    }

    res.status(400).json({
      message: "Poster upload failed. Please check the uploaded file.",
    });
    return;
  }

  // Handle unsupported image formats from Multer fileFilter
  if (
    error instanceof Error &&
    error.message === "Only JPEG, PNG, WEBP, and GIF images are allowed."
  ) {
    res.status(400).json({
      message: error.message,
    });
    return;
  }

  // Read error status and type
  const requestError = error as {
    status?: number;
    type?: string;
  };

  // Handle oversized JSON requests
  if (requestError.status === 413 || requestError.type === "entity.too.large") {
    res.status(413).json({
      message: "Request body is too large. Maximum size is 10KB.",
    });
    return;
  }

  // Handle invalid JSON
  if (
    requestError.status === 400 &&
    requestError.type === "entity.parse.failed"
  ) {
    res.status(400).json({
      message: "Invalid JSON request body",
    });
    return;
  }

  // Log unexpected server errors
  console.error("Unhandled request error:", error);

  // Return a generic error to the client
  res.status(500).json({
    message: "Internal server error",
  });
});

// Export the application
export default app;
