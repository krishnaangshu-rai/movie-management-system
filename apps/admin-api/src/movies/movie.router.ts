import { Router } from "express";

// Import movie controllers
import {
  getMovies,
  createMovie,
  updateMovie,
  deleteMovie,
} from "./movie.controller.js";

// Import admin authentication middleware
import authenticateAdmin from "../auth/auth.middleware.js";

// Import poster upload middleware
import uploadPoster from "../middleware/upload.middleware.js";

// Create a separate router for movie routes
const movieRouter = Router();

// Protect all movie routes with admin authentication
movieRouter.use(authenticateAdmin);

// Get all movies
movieRouter.get("/", getMovies);

// Upload poster and create a new movie
movieRouter.post("/", uploadPoster.single("poster"), createMovie);

// Upload a new poster if provided and update movie details
movieRouter.put("/:id", uploadPoster.single("poster"), updateMovie);

// Delete a movie
movieRouter.delete("/:id", deleteMovie);

// Export the router for app.ts
export default movieRouter;
