// Import the movie repository function
import { findAllMovies } from "./movie.repository.js";

// Fetch all movies through the repository
export const getAllMovies = async () => {
  // Get movies from the repository
  return await findAllMovies();
};
