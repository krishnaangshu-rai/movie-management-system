import bcrypt from "bcrypt";
import pool from "../config/db.js";

// Read default admin credentials from environment variables
const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;

// Create the default admin account
const seedAdmin = async () => {
  try {
    // Check if required credentials are available
    if (!email || !password) {
      throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required");
    }

    // Hash the password before storing it
    const passwordHash = await bcrypt.hash(password, 12);

    // Insert admin only if the email does not already exist
    const result = await pool.query(
      `INSERT INTO admins (email, password_hash)
       VALUES ($1, $2)
       ON CONFLICT (email) DO NOTHING
       RETURNING id, email`,
      [email, passwordHash],
    );

    // Display the result
    if (result.rowCount === 0) {
      console.log("Admin already exists. No new admin created.");
    } else {
      console.log("Default admin created:", result.rows[0].email);
    }
  } catch (error) {
    console.error("Admin seeding failed:", error);
    process.exitCode = 1;
  } finally {
    // Close the database connection
    await pool.end();
  }
};

// Run the seed function
seedAdmin();
