import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import authRepository from "./auth.repository.js";

// Handle admin login
const loginAdmin = async (email: string, password: string) => {
  // Find admin using email
  const admin = await authRepository.findAdminByEmail(email);

  // Check if admin exists
  if (!admin) {
    throw new Error("Invalid email or password");
  }

  // Compare entered password with stored hash
  const isPasswordValid = await bcrypt.compare(
    password,
    admin.password_hash,
  );

  // Reject invalid password
  if (!isPasswordValid) {
    throw new Error("Invalid email or password");
  }

  // Get JWT secret from environment
  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    throw new Error("JWT_SECRET is not configured");
  }

  // Generate JWT token
  const token = jwt.sign(
    { id: admin.id, email: admin.email },
    jwtSecret,
    { expiresIn: "1d" },
  );

  // Return admin details and token
  return {
    admin: {
      id: admin.id,
      email: admin.email,
    },
    token,
  };
};

export default {
  loginAdmin,
};
