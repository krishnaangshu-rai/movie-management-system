import type { Request, Response } from "express";
import { unlink } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

// Import movie service functions
import {
  getAllMovies,
  addMovie,
  editMovieDetails,
  deleteMovieById,
} from "./movie.service.js";

// Import MovieInput type
import type { MovieInput } from "./movie.types.js";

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

// Maximum allowed character lengths
const MAX_TITLE_LENGTH = 200;
const MAX_DESCRIPTION_LENGTH = 2000;
const MAX_POSTER_URL_LENGTH = 2048;

// Locate the shared uploads folder
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadsFolder = path.resolve(__dirname, "../../../../uploads/posters");

// Check whether request body is a valid object
const isValidObject = (data: unknown): data is Record<string, unknown> => {
  return typeof data === "object" && data !== null && !Array.isArray(data);
};

// Check whether a date is a valid YYYY-MM-DD date
const isValidDate = (date: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const parsedDate = new Date(`${date}T00:00:00.000Z`);

  return (
    !Number.isNaN(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === date
  );
};

// Convert multipart form values into correct data types
const normalizeMovieData = (data: unknown): unknown => {
  if (!isValidObject(data)) {
    return data;
  }

  const normalized = { ...data };

  // Convert rating string into a number
  if (typeof normalized.rating === "string") {
    normalized.rating =
      normalized.rating.trim() === "" ? null : Number(normalized.rating);
  }

  // Convert checkbox values into booleans
  for (const field of ["is_top", "is_hot"] as const) {
    if (typeof normalized[field] === "string") {
      if (normalized[field] === "true") {
        normalized[field] = true;
      } else if (normalized[field] === "false") {
        normalized[field] = false;
      }
    }
  }

  // Convert empty optional fields into null
  for (const field of ["description", "poster_url", "release_date"] as const) {
    if (normalized[field] === "") {
      normalized[field] = null;
    }
  }

  return normalized;
};

// Validate incoming movie data
const isValidMovieData = (data: unknown): data is MovieInput => {
  if (!isValidObject(data)) {
    return false;
  }

  // Reject unexpected fields
  const unknownFields = Object.keys(data).filter(
    (field) => !allowedFields.includes(field),
  );

  if (unknownFields.length > 0) {
    return false;
  }

  // Validate title
  if (
    typeof data.title !== "string" ||
    !data.title.trim() ||
    data.title.length > MAX_TITLE_LENGTH
  ) {
    return false;
  }

  // Validate description
  if (
    data.description !== undefined &&
    data.description !== null &&
    (typeof data.description !== "string" ||
      data.description.length > MAX_DESCRIPTION_LENGTH)
  ) {
    return false;
  }

  // Validate poster URL or uploaded image path
  if (
    data.poster_url !== undefined &&
    data.poster_url !== null &&
    (typeof data.poster_url !== "string" ||
      data.poster_url.length > MAX_POSTER_URL_LENGTH)
  ) {
    return false;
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
    return false;
  }

  // Validate is_top
  if (data.is_top !== undefined && typeof data.is_top !== "boolean") {
    return false;
  }

  // Validate is_hot
  if (data.is_hot !== undefined && typeof data.is_hot !== "boolean") {
    return false;
  }

  // Validate release date
  if (
    data.release_date !== undefined &&
    data.release_date !== null &&
    (typeof data.release_date !== "string" || !isValidDate(data.release_date))
  ) {
    return false;
  }

  return true;
};

// Get validation error message
const getMovieValidationError = (data: unknown): string => {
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

  // Validate title
  if (typeof data.title !== "string" || !data.title.trim()) {
    return "Movie title is required";
  }

  if (data.title.length > MAX_TITLE_LENGTH) {
    return "Movie title cannot exceed 200 characters";
  }

  // Validate description
  if (
    data.description !== undefined &&
    data.description !== null &&
    typeof data.description !== "string"
  ) {
    return "Description must be a string";
  }

  if (
    typeof data.description === "string" &&
    data.description.length > MAX_DESCRIPTION_LENGTH
  ) {
    return "Description cannot exceed 2000 characters";
  }

  // Validate poster URL
  if (
    data.poster_url !== undefined &&
    data.poster_url !== null &&
    typeof data.poster_url !== "string"
  ) {
    return "Poster URL must be a string";
  }

  if (
    typeof data.poster_url === "string" &&
    data.poster_url.length > MAX_POSTER_URL_LENGTH
  ) {
    return "Poster URL cannot exceed 2048 characters";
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

  return "Invalid movie data";
};

// Validate movie ID from URL parameters
const getValidMovieId = (id: unknown): number | null => {
  if (typeof id !== "string" || !/^[1-9]\d*$/.test(id)) {
    return null;
  }

  const movieId = Number(id);

  if (!Number.isSafeInteger(movieId)) {
    return null;
  }

  return movieId;
};

// Create the poster path for database storage
const getUploadedPosterPath = (filename: string): string => {
  return `/uploads/posters/${filename}`;
};

// Delete a local poster only when no movie uses it
const cleanupPosterIfUnused = async (
  posterPath: string | null | undefined,
): Promise<void> => {
  // Ignore empty paths and external image URLs
  if (!posterPath || !/^\/uploads\/posters\/[^/]+$/.test(posterPath)) {
    return;
  }

  try {
    // Check whether another movie still uses this poster
    const movies = await getAllMovies();

    const isStillUsed = movies.some((movie) => movie.poster_url === posterPath);

    if (isStillUsed) {
      return;
    }

    // Delete the unused local image
    const filename = path.basename(posterPath);
    const filePath = path.resolve(uploadsFolder, filename);

    await unlink(filePath);

    console.log("Unused poster deleted:", filename);
  } catch (error) {
    const fileError = error as NodeJS.ErrnoException;

    if (fileError.code !== "ENOENT") {
      console.error("Poster cleanup failed:", error);
    }
  }
};

// Handle requests to get all movies
export const getMovies = async (req: Request, res: Response): Promise<void> => {
  try {
    const movies = await getAllMovies();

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
    const normalizedData = normalizeMovieData(req.body);

    const movieData = {
      ...(isValidObject(normalizedData) ? normalizedData : {}),
      ...(req.file
        ? { poster_url: getUploadedPosterPath(req.file.filename) }
        : {}),
    };

    if (!isValidMovieData(movieData)) {
      res.status(400).json({
        message: getMovieValidationError(movieData),
      });
      return;
    }

    const newMovie = await addMovie(movieData);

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
    const movieId = getValidMovieId(req.params.id);

    if (movieId === null) {
      res.status(400).json({
        message: "Invalid movie ID",
      });
      return;
    }

    // Get the existing movie before updating
    const existingMovies = await getAllMovies();
    const existingMovie = existingMovies.find((movie) => movie.id === movieId);

    if (!existingMovie) {
      res.status(404).json({
        message: "Movie not found",
      });
      return;
    }

    const normalizedData = normalizeMovieData(req.body);

    const movieData = {
      ...(isValidObject(normalizedData) ? normalizedData : {}),
      ...(req.file
        ? { poster_url: getUploadedPosterPath(req.file.filename) }
        : {}),
    };

    if (!isValidMovieData(movieData)) {
      res.status(400).json({
        message: getMovieValidationError(movieData),
      });
      return;
    }

    const updatedMovie = await editMovieDetails(movieId, movieData);

    if (!updatedMovie) {
      res.status(404).json({
        message: "Movie not found",
      });
      return;
    }

    // Clean up the previous poster if it is no longer used
    if (existingMovie.poster_url !== updatedMovie.poster_url) {
      await cleanupPosterIfUnused(existingMovie.poster_url);
    }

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
    const movieId = getValidMovieId(req.params.id);

    if (movieId === null) {
      res.status(400).json({
        message: "Invalid movie ID",
      });
      return;
    }

    const deletedMovie = await deleteMovieById(movieId);

    if (!deletedMovie) {
      res.status(404).json({
        message: "Movie not found",
      });
      return;
    }

    // Clean up the poster if no other movie uses it
    await cleanupPosterIfUnused(deletedMovie.poster_url);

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
