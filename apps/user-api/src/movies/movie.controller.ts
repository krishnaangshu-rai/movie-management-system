import type { Request, Response } from "express";

// Import the movie service
import { getAllMovies } from "./movie.service.js";

// Handle requests to get all movies
export const getMovies = async (req: Request, res: Response): Promise<void> => {
  try {
    // Get movies from the service
    const movies = await getAllMovies();

    // Send movies back to the client
    res.status(200).json({
      message: "Movies fetched successfully",
      movies: movies,
    });
  } catch (error) {
    // Display the error in the terminal
    console.error("Error fetching movies:", error);

    // Send an error response
    res.status(500).json({
      message: "Failed to fetch movies",
    });
  }
};
