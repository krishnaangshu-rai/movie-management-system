import express, {
  type Express,
  type Request,
  type Response,
  type NextFunction,
} from "express";

import movieRouter from "./movies/movie.router.js";

// Create an Express application
const app: Express = express();

// Hide Express technology information
app.disable("x-powered-by");

// Allow JSON requests with a maximum body size of 10KB
app.use(express.json({ limit: "10kb" }));

// Connect movie routes under /api/movies
app.use("/api/movies", movieRouter);

// Handle requests to the root URL
app.get("/", (req, res) => {
  res.send("Welcome to Movie Management Admin API");
});

// Centralized error handler
app.use((error: unknown, req: Request, res: Response, next: NextFunction) => {
  // Read error status and type
  const requestError = error as {
    status?: number;
    type?: string;
  };

  // Handle oversized JSON requests
  if (requestError.status === 413 || requestError.type === "entity.too.large") {
    res.status(413).json({
      message: "Request body is too large. Maximum size is 10KB.",
    });
    return;
  }

  // Handle invalid JSON
  if (
    requestError.status === 400 &&
    requestError.type === "entity.parse.failed"
  ) {
    res.status(400).json({
      message: "Invalid JSON request body",
    });
    return;
  }

  // Log unexpected server errors
  console.error("Unhandled request error:", error);

  // Return a generic error to the client
  res.status(500).json({
    message: "Internal server error",
  });
});

// Export the application
export default app;
