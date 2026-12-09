import type { Request, Response } from "express";
import authService from "./auth.service.js";

// Handle admin login request
const login = async (req: Request, res: Response) => {
  try {
    // Get email and password from request body
    const { email, password } = req.body;

    // Validate required fields
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    // Call auth service
    const result = await authService.loginAdmin(email, password);

    // Return login result
    return res.status(200).json({
      message: "Login successful",
      ...result,
    });
  } catch (error) {
    // Handle invalid credentials
    if (
      error instanceof Error &&
      error.message === "Invalid email or password"
    ) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // Handle unexpected errors
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

export default {
  login,
};
