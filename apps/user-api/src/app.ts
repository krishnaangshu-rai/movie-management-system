import express, { type Express } from "express";
import movieRouter from "./movies/movie.router.js";
import cors from "cors";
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

// Allow frontend applications to access this API
app.use(cors());

// Allow the server to read JSON request bodies
app.use(express.json());

// Connect movie routes under /api/movies
app.use("/api/movies", movieRouter);

// Export the application
export default app;
