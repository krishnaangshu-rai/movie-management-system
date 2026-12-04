import pg from "pg";

// Get the PostgreSQL connection pool
const { Pool } = pg;

// Create a connection pool
const pool = new Pool({
  host: "localhost",
  port: 5432,
  database: "movie_management",
  user: "krishnaangshurai",
});

// Export the pool for database queries
export default pool;
