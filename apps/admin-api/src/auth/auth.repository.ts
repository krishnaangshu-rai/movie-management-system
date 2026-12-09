import pool from "../config/db.js";

// Find an admin using their email
const findAdminByEmail = async (email: string) => {
  const result = await pool.query(
    "SELECT id, email, password_hash FROM admins WHERE email = $1",
    [email],
  );

  return result.rows[0] || null;
};

export default {
  findAdminByEmail,
};
