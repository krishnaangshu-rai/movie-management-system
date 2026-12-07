import type { Request, Response } from "express";

// Import movie service functions
import {
  getAllMovies,
  addMovie,
  editMovieDetails,
  deleteMovieById,
} from "./movie.service.js";

// Allowed fields for movie data
const allowedFields = [
  "title",
  "description",
  "poster_url",
  "release_date",
  "rating",
  "is_top",
  "is_hot",
];

// Check whether request body is a valid object
const isValidObject = (data: unknown): data is Record<string, unknown> => {
  return typeof data === "object" && data !== null && !Array.isArray(data);
};

// Check whether a date is a valid YYYY-MM-DD date
const isValidDate = (date: string): boolean => {
  // Check expected date format
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  // Parse the date
  const parsedDate = new Date(`${date}T00:00:00.000Z`);

  // Confirm parsed date matches original date
  return (
    !Number.isNaN(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === date
  );
};

// Validate incoming movie data
const validateMovieData = (data: unknown): string | null => {
  // Check whether body is a valid object
  if (!isValidObject(data)) {
    return "Invalid request body";
  }

  // Reject unexpected fields
  const unknownFields = Object.keys(data).filter(
    (field) => !allowedFields.includes(field),
  );

  if (unknownFields.length > 0) {
    return `Unexpected fields: ${unknownFields.join(", ")}`;
  }

  // Validate movie title
  if (typeof data.title !== "string" || !data.title.trim()) {
    return "Movie title is required";
  }

  // Validate description
  if (
    data.description !== undefined &&
    data.description !== null &&
    typeof data.description !== "string"
  ) {
    return "Description must be a string";
  }

  // Validate poster URL
  if (
    data.poster_url !== undefined &&
    data.poster_url !== null &&
    typeof data.poster_url !== "string"
  ) {
    return "Poster URL must be a string";
  }

  // Validate rating
  if (
    data.rating !== undefined &&
    data.rating !== null &&
    (typeof data.rating !== "number" ||
      !Number.isFinite(data.rating) ||
      data.rating < 0 ||
      data.rating > 10)
  ) {
    return "Rating must be a number between 0 and 10";
  }

  // Validate is_top
  if (data.is_top !== undefined && typeof data.is_top !== "boolean") {
    return "is_top must be true or false";
  }

  // Validate is_hot
  if (data.is_hot !== undefined && typeof data.is_hot !== "boolean") {
    return "is_hot must be true or false";
  }

  // Validate release date
  if (
    data.release_date !== undefined &&
    data.release_date !== null &&
    (typeof data.release_date !== "string" || !isValidDate(data.release_date))
  ) {
    return "Release date must be a valid YYYY-MM-DD date";
  }

  // All validations passed
  return null;
};

// Validate movie ID from URL parameters
const getValidMovieId = (id: unknown): number | null => {
  // Make sure ID is a string containing only positive digits
  if (typeof id !== "string" || !/^[1-9]\d*$/.test(id)) {
    return null;
  }

  // Convert string ID into a number
  const movieId = Number(id);

  // Check whether it is a safe integer
  if (!Number.isSafeInteger(movieId)) {
    return null;
  }

  return movieId;
};

// Handle requests to get all movies
export const getMovies = async (req: Request, res: Response): Promise<void> => {
  try {
    // Get all movies from the service
    const movies = await getAllMovies();

    // Send movies back to the client
    res.status(200).json({
      message: "Movies fetched successfully",
      movies,
    });
  } catch (error) {
    console.error("Error fetching movies:", error);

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
    // Validate incoming movie data
    const validationError = validateMovieData(req.body);

    if (validationError) {
      res.status(400).json({
        message: validationError,
      });
      return;
    }

    // Get validated movie data
    const movieData = req.body;

    // Create movie through the service
    const newMovie = await addMovie(movieData);

    // Send created movie back to the client
    res.status(201).json({
      message: "Movie created successfully",
      movie: newMovie,
    });
  } catch (error) {
    console.error("Error creating movie:", error);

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
    // Validate movie ID
    const movieId = getValidMovieId(req.params.id);

    if (movieId === null) {
      res.status(400).json({
        message: "Invalid movie ID",
      });
      return;
    }

    // Validate incoming movie data
    const validationError = validateMovieData(req.body);

    if (validationError) {
      res.status(400).json({
        message: validationError,
      });
      return;
    }

    // Get validated movie data
    const movieData = req.body;

    // Update movie through the service
    const updatedMovie = await editMovieDetails(movieId, movieData);

    // Check whether movie exists
    if (!updatedMovie) {
      res.status(404).json({
        message: "Movie not found",
      });
      return;
    }

    // Send updated movie back to the client
    res.status(200).json({
      message: "Movie updated successfully",
      movie: updatedMovie,
    });
  } catch (error) {
    console.error("Error updating movie:", error);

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
    // Validate movie ID
    const movieId = getValidMovieId(req.params.id);

    if (movieId === null) {
      res.status(400).json({
        message: "Invalid movie ID",
      });
      return;
    }

    // Delete movie through the service
    const deletedMovie = await deleteMovieById(movieId);

    // Check whether movie exists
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
    console.error("Error deleting movie:", error);

    res.status(500).json({
      message: "Failed to delete movie",
    });
  }
};
