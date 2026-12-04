import { Router } from "express";

// Import the movie controller
import { getMovies } from "./movie.controller.js";

// Create a separate router
const movieRouter = Router();

// Handle GET requests to fetch all movies
movieRouter.get("/", getMovies);

// Export the router
export default movieRouter;
