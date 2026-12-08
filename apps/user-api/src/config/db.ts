import pg from "pg";

// Get the PostgreSQL connection pool
const { Pool } = pg;

// Connect User API using read-only database credentials
const pool = new Pool({
  host: process.env.USER_DB_HOST,
  port: Number(process.env.USER_DB_PORT),
  database: process.env.USER_DB_NAME,
  user: process.env.USER_DB_USER,
  password: process.env.USER_DB_PASSWORD,
});

// Export the database connection pool
export default pool;
