// Import movie database functions from the repository
import {
  findAllMovies,
  createMovie as insertMovie,
  updateMovie as editMovie,
  deleteMovie as removeMovie,
} from "./movie.repository.js";

// Import the MovieInput type
import type { MovieInput } from "./movie.types.js";

// Fetch all movies through the repository
export const getAllMovies = async () => {
  // Get all movies from the database
  return await findAllMovies();
};

// Create a new movie
export const addMovie = async (movie: MovieInput) => {
  // Pass movie data to the repository for insertion
  return await insertMovie(movie);
};

// Update an existing movie
export const editMovieDetails = async (id: number, movie: MovieInput) => {
  // Pass movie ID and updated data to the repository
  return await editMovie(id, movie);
};

// Delete a movie using its ID
export const deleteMovieById = async (id: number) => {
  // Ask the repository to delete the movie
  return await removeMovie(id);
};
