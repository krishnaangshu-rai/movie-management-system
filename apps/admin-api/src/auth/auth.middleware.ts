import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

// Define the JWT payload structure
interface AdminTokenPayload {
  id: number;
  email: string;
}

// Verify admin authentication
const authenticateAdmin = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    // Get authorization header
    const authHeader = req.headers.authorization;

    // Check if token exists and uses Bearer format
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Authentication token is required",
      });
    }

    // Extract token from authorization header
    const token = authHeader.split(" ")[1];

    // Get JWT secret
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
      throw new Error("JWT_SECRET is not configured");
    }

    // Verify token
    const decoded = jwt.verify(token, jwtSecret);

    // Check token payload
    if (
      typeof decoded === "string" ||
      typeof decoded.id !== "number" ||
      typeof decoded.email !== "string"
    ) {
      return res.status(401).json({
        message: "Invalid authentication token",
      });
    }

    // Attach admin information to request
    (req as Request & { admin: AdminTokenPayload }).admin = {
      id: decoded.id,
      email: decoded.email,
    };

    // Continue to the next middleware or route
    next();
  } catch (error) {
    // Handle invalid or expired tokens
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({
        message: "Invalid or expired authentication token",
      });
    }

    console.error("Authentication error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export default authenticateAdmin;
