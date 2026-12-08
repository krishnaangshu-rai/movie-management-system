import pg from "pg";

// Get the PostgreSQL connection pool
const { Pool } = pg;

// Create a connection pool using environment variables
const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

// Export the pool for database queries
export default pool;
