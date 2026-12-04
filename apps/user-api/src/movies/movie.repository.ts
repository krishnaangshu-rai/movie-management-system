import pool from "../config/db.js";

// Fetch all movies from the database
export const findAllMovies = async () => {
  // Get all movies, ordered by ID
  const result = await pool.query("SELECT * FROM movies ORDER BY id ASC");

  // Return all movie records
  return result.rows;
};
