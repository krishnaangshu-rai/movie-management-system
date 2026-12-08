// Import the PostgreSQL connection pool
import pool from "../config/db.js";

// Import the MovieInput type
import type { MovieInput } from "./movie.types.js";

// Fetch all movies from the database
export const findAllMovies = async () => {
  // Get all movies, ordered by ID
  const result = await pool.query("SELECT * FROM movies ORDER BY id ASC");

  // Return all movie records
  return result.rows;
};

// Insert a new movie into the database
export const createMovie = async (movie: MovieInput) => {
  // Insert movie data using a parameterized query
  const result = await pool.query(
    `INSERT INTO movies
    (title, description, poster_url, release_date, rating, is_top, is_hot)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING *`,
    [
      movie.title,
      movie.description,
      movie.poster_url,
      movie.release_date,
      movie.rating,
      movie.is_top,
      movie.is_hot,
    ],
  );

  // Return the newly created movie
  return result.rows[0];
};

// Update an existing movie in the database
export const updateMovie = async (id: number, movie: MovieInput) => {
  // Update movie fields for the matching ID
  const result = await pool.query(
    `UPDATE movies
     SET
       title = $1,
       description = $2,
       poster_url = $3,
       release_date = $4,
       rating = $5,
       is_top = $6,
       is_hot = $7,
       updated_at = CURRENT_TIMESTAMP
     WHERE id = $8
     RETURNING *`,
    [
      movie.title,
      movie.description,
      movie.poster_url,
      movie.release_date,
      movie.rating,
      movie.is_top,
      movie.is_hot,
      id,
    ],
  );

  // Return the updated movie
  return result.rows[0];
};

// Delete an existing movie from the database
export const deleteMovie = async (id: number) => {
  // Delete the movie matching the given ID
  const result = await pool.query(
    `DELETE FROM movies
     WHERE id = $1
     RETURNING *`,
    [id],
  );

  // Return the deleted movie
  return result.rows[0];
};
