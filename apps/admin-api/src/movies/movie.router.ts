import { Router } from "express";

// Import movie controllers
import {
  getMovies,
  createMovie,
  updateMovie,
  deleteMovie,
} from "./movie.controller.js";

// Create a separate router for movie routes
const movieRouter = Router();

// Connect GET / to the getMovies controller
movieRouter.get("/", getMovies);

// Connect POST / to the createMovie controller
movieRouter.post("/", createMovie);

// Connect PUT /:id to the updateMovie controller
movieRouter.put("/:id", updateMovie);

// Connect DELETE /:id to the deleteMovie controller
movieRouter.delete("/:id", deleteMovie);

// Export the router for app.ts
export default movieRouter;
