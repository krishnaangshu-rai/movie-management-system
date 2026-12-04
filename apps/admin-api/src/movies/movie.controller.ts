import type { Request, Response } from "express";

// Import movie service functions
import {
  getAllMovies,
  addMovie,
  editMovieDetails,
  deleteMovieById,
} from "./movie.service.js";

// Handle requests to get all movies
export const getMovies = async (req: Request, res: Response): Promise<void> => {
  try {
    // Wait for movies from the service
    const movies = await getAllMovies();

    // Send the movies back to the client
    res.json({
      message: "Movies fetched successfully",
      movies: movies,
    });
  } catch (error) {
    // Handle database or server errors
    console.error("Error fetching movies:", error);

    // Send an error response
    res.status(500).json({
      message: "Failed to fetch movies",
    });
  }
};

// Handle requests to create a new movie
export const createMovie = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    // Get movie data from the request body
    const movieData = req.body;

    // Check whether the movie title is missing or empty
    if (!movieData.title || !movieData.title.trim()) {
      res.status(400).json({
        message: "Movie title is required",
      });
      return;
    }

    // Check whether the rating is a valid number
    if (
      movieData.rating !== undefined &&
      (typeof movieData.rating !== "number" ||
        movieData.rating < 0 ||
        movieData.rating > 10)
    ) {
      res.status(400).json({
        message: "Rating must be a number between 0 and 10",
      });
      return;
    }

    // Check whether is_top is a boolean
    if (
      movieData.is_top !== undefined &&
      typeof movieData.is_top !== "boolean"
    ) {
      res.status(400).json({
        message: "is_top must be true or false",
      });
      return;
    }

    // Check whether is_hot is a boolean
    if (
      movieData.is_hot !== undefined &&
      typeof movieData.is_hot !== "boolean"
    ) {
      res.status(400).json({
        message: "is_hot must be true or false",
      });
      return;
    }

    // Check whether the release date is valid
    if (
      movieData.release_date !== undefined &&
      movieData.release_date !== null &&
      Number.isNaN(Date.parse(movieData.release_date))
    ) {
      res.status(400).json({
        message: "Release date must be a valid date",
      });
      return;
    }

    // Send movie data to the service
    const newMovie = await addMovie(movieData);

    // Send the created movie back to the client
    res.status(201).json({
      message: "Movie created successfully",
      movie: newMovie,
    });
  } catch (error) {
    // Handle database or server errors
    console.error("Error creating movie:", error);

    // Send an error response
    res.status(500).json({
      message: "Failed to create movie",
    });
  }
};

// Handle requests to update an existing movie
export const updateMovie = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    // Get movie ID from the URL
    const movieId = Number(req.params.id);

    // Check whether the movie ID is a valid positive number
    if (!Number.isInteger(movieId) || movieId <= 0) {
      res.status(400).json({
        message: "Invalid movie ID",
      });
      return;
    }

    // Get updated movie data from the request body
    const movieData = req.body;

    // Check whether the movie title is missing or empty
    if (!movieData.title || !movieData.title.trim()) {
      res.status(400).json({
        message: "Movie title is required",
      });
      return;
    }

    // Check whether the rating is a valid number
    if (
      movieData.rating !== undefined &&
      (typeof movieData.rating !== "number" ||
        movieData.rating < 0 ||
        movieData.rating > 10)
    ) {
      res.status(400).json({
        message: "Rating must be a number between 0 and 10",
      });
      return;
    }

    // Check whether is_top is a boolean
    if (
      movieData.is_top !== undefined &&
      typeof movieData.is_top !== "boolean"
    ) {
      res.status(400).json({
        message: "is_top must be true or false",
      });
      return;
    }

    // Check whether is_hot is a boolean
    if (
      movieData.is_hot !== undefined &&
      typeof movieData.is_hot !== "boolean"
    ) {
      res.status(400).json({
        message: "is_hot must be true or false",
      });
      return;
    }

    // Check whether the release date is valid
    if (
      movieData.release_date !== undefined &&
      movieData.release_date !== null &&
      Number.isNaN(Date.parse(movieData.release_date))
    ) {
      res.status(400).json({
        message: "Release date must be a valid date",
      });
      return;
    }

    // Send ID and movie data to the service
    const updatedMovie = await editMovieDetails(movieId, movieData);

    // Check whether the movie exists
    if (!updatedMovie) {
      res.status(404).json({
        message: "Movie not found",
      });
      return;
    }

    // Send the updated movie back to the client
    res.status(200).json({
      message: "Movie updated successfully",
      movie: updatedMovie,
    });
  } catch (error) {
    // Handle database or server errors
    console.error("Error updating movie:", error);

    // Send an error response
    res.status(500).json({
      message: "Failed to update movie",
    });
  }
};

// Handle requests to delete a movie
export const deleteMovie = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    // Get movie ID from the URL
    const movieId = Number(req.params.id);

    // Check whether the movie ID is a valid positive number
    if (!Number.isInteger(movieId) || movieId <= 0) {
      res.status(400).json({
        message: "Invalid movie ID",
      });
      return;
    }

    // Send movie ID to the service
    const deletedMovie = await deleteMovieById(movieId);

    // Check whether the movie exists
    if (!deletedMovie) {
      res.status(404).json({
        message: "Movie not found",
      });
      return;
    }

    // Send success response
    res.status(200).json({
      message: "Movie deleted successfully",
      movie: deletedMovie,
    });
  } catch (error) {
    // Handle database or server errors
    console.error("Error deleting movie:", error);

    // Send an error response
    res.status(500).json({
      message: "Failed to delete movie",
    });
  }
};
