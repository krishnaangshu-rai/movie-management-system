import app from "./app.js";

// Define the server port
const PORT = 4001;

// Start the User API server
app.listen(PORT, () => {
  console.log(`User API running on http://localhost:${PORT}`);
});
