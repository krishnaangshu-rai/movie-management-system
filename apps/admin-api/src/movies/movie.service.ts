// Import movie database functions
import {
  findAllMovies,
  createMovie as insertMovie,
  updateMovie as editMovie,
  deleteMovie as removeMovie,
} from "./movie.repository.js";

// Fetch all movies through the repository
export const getAllMovies = async () => {
  // Get movies from the repository
  return await findAllMovies();
};

// Create a new movie through the repository
export const addMovie = async (movie: any) => {
  // Send movie data to the repository
  return await insertMovie(movie);
};

// Update an existing movie through the repository
export const editMovieDetails = async (id: number, movie: any) => {
  // Send movie ID and updated data to the repository
  return await editMovie(id, movie);
};

// Delete a movie through the repository
export const deleteMovieById = async (id: number) => {
  // Send movie ID to the repository
  return await removeMovie(id);
};
