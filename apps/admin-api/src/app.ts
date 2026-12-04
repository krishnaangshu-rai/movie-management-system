import express, { type Express } from "express";
import movieRouter from "./movies/movie.router.js";

// Create an Express application
const app: Express = express();

// Allow the server to read JSON request bodies
app.use(express.json());

// Connect movie routes under /api/movies
app.use("/api/movies", movieRouter);

// Handle requests to the root URL
app.get("/", (req, res) => {
  // Send a welcome message
  res.send("Welcome to Movie Management Admin API");
});

// Export the application
export default app;
