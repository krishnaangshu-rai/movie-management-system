import "./style.css";

// Get the main application container
const app = document.querySelector("#app");

// Get saved admin token
const getToken = () => sessionStorage.getItem("adminToken");

// Store movies fetched from the API
let movies = [];

// Send requests to Admin API
async function apiRequest(url, options = {}) {
  const headers = {
    Authorization: `Bearer ${getToken()}`,
    ...options.headers,
  };

  // FormData must NOT receive a manually set Content-Type.
  // The browser automatically adds multipart/form-data and its boundary.
  if (options.body && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const text = await response.text();

  let data;

  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error("Server returned an invalid response.");
  }

  if (!response.ok) {
    const error = new Error(data.message || "Request failed.");
    error.status = response.status;
    throw error;
  }

  return data;
}

// Display login page
function renderLogin() {
  app.innerHTML = `
    <main class="login-container">
      <form class="login-form" id="loginForm">
        <h1>Golden Frame</h1>
        <p>Sign in to your admin account.</p>

        <label for="email">Email</label>
        <input type="email" id="email" required>

        <label for="password">Password</label>
        <input type="password" id="password" required>

        <button type="submit">Login</button>
        <p id="message"></p>
      </form>
    </main>
  `;

  document
    .querySelector("#loginForm")
    .addEventListener("submit", async (event) => {
      event.preventDefault();

      const message = document.querySelector("#message");
      const button = event.currentTarget.querySelector("button");

      try {
        button.disabled = true;
        message.textContent = "Logging in...";

        const response = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: document.querySelector("#email").value.trim(),
            password: document.querySelector("#password").value,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Login failed.");
        }

        sessionStorage.setItem("adminToken", data.token);

        history.replaceState({ page: "dashboard" }, "", location.pathname);

        await renderDashboard();
      } catch (error) {
        message.textContent = error.message;
      } finally {
        button.disabled = false;
      }
    });
}

// Format date for display
function formatDate(date) {
  if (!date) return "Not specified";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not specified";
  }

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// Create one movie card
function createMovieCard(movie) {
  const card = document.createElement("article");
  card.className = "movie-item";

  // Display movie poster
  if (movie.poster_url) {
    const poster = document.createElement("img");

    poster.src = movie.poster_url;
    poster.alt = `${movie.title} poster`;
    poster.className = "movie-poster";

    card.appendChild(poster);
  }

  const details = document.createElement("div");
  details.className = "movie-details";

  const title = document.createElement("h3");
  title.textContent = movie.title;

  const description = document.createElement("p");
  description.textContent = movie.description || "No description available.";

  const releaseDate = document.createElement("p");
  releaseDate.textContent = `Release: ${formatDate(movie.release_date)}`;

  const rating = document.createElement("p");
  rating.textContent = `Rating: ${movie.rating ?? "N/A"}`;

  // TOP and HOT badges
  const badges = document.createElement("div");
  badges.className = "movie-badges";

  if (movie.is_top) {
    const badge = document.createElement("span");
    badge.className = "movie-badge top-badge";
    badge.textContent = "TOP";
    badges.appendChild(badge);
  }

  if (movie.is_hot) {
    const badge = document.createElement("span");
    badge.className = "movie-badge hot-badge";
    badge.textContent = "HOT";
    badges.appendChild(badge);
  }

  details.append(title, description, releaseDate, rating, badges);

  // Edit and Delete buttons
  const actions = document.createElement("div");
  actions.className = "movie-actions";

  const editButton = document.createElement("button");
  editButton.textContent = "Edit";

  editButton.addEventListener("click", () => {
    showMovieForm(movie);
  });

  const deleteButton = document.createElement("button");
  deleteButton.textContent = "Delete";

  deleteButton.addEventListener("click", () => {
    deleteMovie(movie.id);
  });

  actions.append(editButton, deleteButton);
  details.appendChild(actions);

  card.appendChild(details);

  return card;
}

// Display movies and apply search filter
function showMovies(searchText = "") {
  const movieList = document.querySelector("#movieList");
  const movieMessage = document.querySelector("#movieMessage");

  if (!movieList || !movieMessage) return;

  movieList.innerHTML = "";

  const filteredMovies = movies.filter((movie) =>
    movie.title.toLowerCase().includes(searchText.toLowerCase()),
  );

  if (filteredMovies.length === 0) {
    movieMessage.textContent = searchText
      ? "No matching movies found."
      : "No movies found. Add your first movie.";

    return;
  }

  movieMessage.textContent = "";

  filteredMovies.forEach((movie) => {
    movieList.appendChild(createMovieCard(movie));
  });
}

// Display movie management dashboard
function renderMoviePage() {
  app.innerHTML = `
    <main class="dashboard-container">

      <header class="dashboard-header">
        <h1 id="homeButton" title="Go to Movies">
          Movie Management
        </h1>

        <button id="logoutButton">Logout</button>
      </header>

      <section class="dashboard-content">

        <div class="dashboard-title">
          <h2>Movies</h2>
          <button id="addMovieButton">Add New Movie</button>
        </div>

        <input
          type="search"
          id="movieSearch"
          placeholder="Search movies..."
          style="width: 100%; max-width: 400px; padding: 12px; margin-bottom: 20px;"
        >

        <p id="movieMessage">Loading movies...</p>

        <div id="movieList"></div>

      </section>

    </main>
  `;

  // Logout admin
  document.querySelector("#logoutButton").addEventListener("click", () => {
    sessionStorage.removeItem("adminToken");

    history.replaceState({ page: "login" }, "", location.pathname);

    renderLogin();
  });

  // Return to dashboard
  document.querySelector("#homeButton").addEventListener("click", () => {
    if (history.state?.page === "form") {
      history.back();
    } else {
      renderDashboard();
    }
  });

  // Open Add Movie form
  document.querySelector("#addMovieButton").addEventListener("click", () => {
    showMovieForm();
  });

  // Search movies by title
  document.querySelector("#movieSearch").addEventListener("input", (event) => {
    showMovies(event.target.value);
  });
}

// Fetch movies and display dashboard
async function renderDashboard() {
  renderMoviePage();

  try {
    const data = await apiRequest("/api/movies");

    movies = data.movies || [];

    showMovies();
  } catch (error) {
    if (error.status === 401) {
      sessionStorage.removeItem("adminToken");
      renderLogin();
      alert("Your session has expired. Please login again.");
      return;
    }

    document.querySelector("#movieMessage").textContent = error.message;
  }
}

// Display Add Movie or Edit Movie form
function showMovieForm(movie = null) {
  const isEditing = Boolean(movie);

  // Add form page to browser history
  if (history.state?.page !== "form") {
    history.pushState(
      {
        page: "form",
        movieId: movie?.id || null,
      },
      "",
      "#movie-form",
    );
  }

  const content = document.querySelector(".dashboard-content");

  content.innerHTML = `
    <div class="dashboard-title">
      <h2>${isEditing ? "Edit Movie" : "Add New Movie"}</h2>

      <button type="button" id="backButton">
        Back to Movies
      </button>
    </div>

    <form id="movieForm" class="movie-form">

      <label for="title">Movie Title *</label>
      <input
        type="text"
        id="title"
        maxlength="200"
        placeholder="Enter movie title"
        required
      >

      <label for="description">Description</label>
      <textarea
        id="description"
        maxlength="2000"
        rows="5"
        placeholder="Enter movie description"
      ></textarea>

      <label for="poster">Movie Poster</label>
      <input
        type="file"
        id="poster"
        name="poster"
        accept="image/jpeg,image/png,image/webp,image/gif"
      >

      <small>
        Supported formats: JPEG, PNG, WEBP, GIF.
        Maximum size: 5MB.
      </small>

      <input
        type="hidden"
        id="poster_url"
        value="${movie?.poster_url || ""}"
      >

      <div
        id="posterPreviewContainer"
        class="poster-preview-container"
        ${movie?.poster_url ? "" : "hidden"}
      >
        <p>Poster Preview</p>
        <img
          id="posterPreview"
          alt="Movie poster preview"
          src="${movie?.poster_url || ""}"
        >
      </div>

      <label for="release_date">Release Date</label>
      <input type="date" id="release_date">

      <label for="rating">Rating (0–10)</label>
      <input
        type="number"
        id="rating"
        min="0"
        max="10"
        step="0.1"
        placeholder="Enter rating"
      >

      <div class="movie-checkboxes">

        <label>
          <input type="checkbox" id="is_top">
          Top Movie
        </label>

        <label>
          <input type="checkbox" id="is_hot">
          Hot Movie
        </label>

      </div>

      <button type="submit">
        ${isEditing ? "Update Movie" : "Save Movie"}
      </button>

      <p id="formMessage" role="status"></p>

    </form>
  `;

  // Get form elements
  const form = document.querySelector("#movieForm");
  const posterInput = document.querySelector("#poster");
  const previewContainer = document.querySelector("#posterPreviewContainer");
  const previewImage = document.querySelector("#posterPreview");
  const message = document.querySelector("#formMessage");
  const submitButton = form.querySelector('button[type="submit"]');

  // Keep track of temporary image preview URL
  let previewUrl = null;

  // Fill existing movie details when editing
  if (movie) {
    document.querySelector("#title").value = movie.title || "";

    document.querySelector("#description").value = movie.description || "";

    document.querySelector("#release_date").value = movie.release_date
      ? String(movie.release_date).slice(0, 10)
      : "";

    document.querySelector("#rating").value = movie.rating ?? "";

    document.querySelector("#is_top").checked = Boolean(movie.is_top);

    document.querySelector("#is_hot").checked = Boolean(movie.is_hot);
  }

  // Preview selected poster before uploading
  posterInput.addEventListener("change", () => {
    const file = posterInput.files[0];

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      previewUrl = null;
    }

    if (!file) {
      previewImage.src = document.querySelector("#poster_url").value;

      previewContainer.hidden = !previewImage.src;
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];

    if (!allowedTypes.includes(file.type)) {
      message.textContent = "Please select a JPEG, PNG, WEBP, or GIF image.";

      posterInput.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      message.textContent = "Image size cannot exceed 5MB.";

      posterInput.value = "";
      return;
    }

    previewUrl = URL.createObjectURL(file);

    previewImage.src = previewUrl;
    previewContainer.hidden = false;

    message.textContent = "";
  });

  // Back to Movies button
  document.querySelector("#backButton").addEventListener("click", () => {
    history.back();
  });

  // Handle Add and Update form submission
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const ratingValue = document.querySelector("#rating").value;
    const posterFile = posterInput.files[0];

    // Build multipart form data for Multer
    const formData = new FormData();

    formData.append("title", document.querySelector("#title").value.trim());

    formData.append(
      "description",
      document.querySelector("#description").value.trim(),
    );

    formData.append(
      "release_date",
      document.querySelector("#release_date").value,
    );

    formData.append("rating", ratingValue);

    formData.append(
      "is_top",
      String(document.querySelector("#is_top").checked),
    );

    formData.append(
      "is_hot",
      String(document.querySelector("#is_hot").checked),
    );

    // Keep the old poster when editing without selecting a new one.
    // If a new file is selected, the backend will use the uploaded file.
    formData.append("poster_url", document.querySelector("#poster_url").value);

    // Attach image using the exact field name expected by Multer
    if (posterFile) {
      formData.append("poster", posterFile);
    }

    try {
      submitButton.disabled = true;

      message.textContent = isEditing ? "Updating movie..." : "Saving movie...";

      const url = isEditing ? `/api/movies/${movie.id}` : "/api/movies";

      const method = isEditing ? "PUT" : "POST";

      // Send FormData without manually setting Content-Type
      const data = await apiRequest(url, {
        method,
        body: formData,
      });

      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        previewUrl = null;
      }

      alert(data.message || "Movie saved successfully.");

      // Return to dashboard after successful save
      history.replaceState({ page: "dashboard" }, "", location.pathname);

      await renderDashboard();
    } catch (error) {
      message.textContent = error.message;

      if (error.status === 401) {
        sessionStorage.removeItem("adminToken");
        renderLogin();
        alert("Your session has expired. Please login again.");
      }
    } finally {
      submitButton.disabled = false;
    }
  });
}

// Delete a movie
async function deleteMovie(movieId) {
  const confirmed = confirm("Are you sure you want to delete this movie?");

  if (!confirmed) return;

  try {
    const data = await apiRequest(`/api/movies/${movieId}`, {
      method: "DELETE",
    });

    alert(data.message);

    await renderDashboard();
  } catch (error) {
    if (error.status === 401) {
      sessionStorage.removeItem("adminToken");
      renderLogin();
      alert("Your session has expired. Please login again.");
      return;
    }

    alert(error.message);
  }
}

// Handle browser Back and Forward navigation
window.addEventListener("popstate", (event) => {
  if (!getToken()) {
    renderLogin();
    return;
  }

  if (event.state?.page === "dashboard") {
    renderDashboard();
  }

  if (event.state?.page === "form") {
    const movie = movies.find((item) => item.id === event.state.movieId);

    showMovieForm(movie || null);
  }
});

// Set initial browser history state
history.replaceState({ page: "dashboard" }, "", location.pathname);

// Check login status when application loads
if (getToken()) {
  renderDashboard();
} else {
  renderLogin();
}
