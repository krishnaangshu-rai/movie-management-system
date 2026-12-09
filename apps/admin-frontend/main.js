import "./style.css";

// Main application container
const app = document.querySelector("#app");

// Get saved admin token
const getToken = () => sessionStorage.getItem("adminToken");

// Read API response safely
async function readResponse(response) {
  const text = await response.text();

  let data;

  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error("Server returned an invalid response.");
  }

  if (!response.ok) {
    throw new Error(data.message || "Request failed.");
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
        <input type="email" id="email" placeholder="Enter your email" required>

        <label for="password">Password</label>
        <input type="password" id="password" placeholder="Enter your password" required>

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
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: document.querySelector("#email").value.trim(),
            password: document.querySelector("#password").value,
          }),
        });

        const data = await readResponse(response);

        sessionStorage.setItem("adminToken", data.token);

        renderDashboard();
      } catch (error) {
        message.textContent = error.message;
      } finally {
        button.disabled = false;
      }
    });
}

// Format release date
function formatDate(date) {
  if (!date) return "Not specified";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// Create a movie card
function createMovieCard(movie) {
  const card = document.createElement("article");
  card.className = "movie-item";

  // Movie poster
  if (movie.poster_url) {
    const poster = document.createElement("img");
    poster.src = movie.poster_url;
    poster.alt = `${movie.title} poster`;
    poster.className = "movie-poster";
    card.appendChild(poster);
  } else {
    const placeholder = document.createElement("div");
    placeholder.className = "movie-poster-placeholder";
    placeholder.textContent = "No Poster";
    card.appendChild(placeholder);
  }

  const details = document.createElement("div");
  details.className = "movie-details";

  const title = document.createElement("h3");
  title.textContent = movie.title;

  const date = document.createElement("p");
  date.textContent = `Released: ${formatDate(movie.release_date)}`;

  const rating = document.createElement("p");
  rating.textContent = `Rating: ${movie.rating ?? "N/A"}`;

  const description = document.createElement("p");
  description.textContent = movie.description || "No description available.";

  const badges = document.createElement("div");
  badges.className = "movie-badges";

  if (movie.is_top) {
    const topBadge = document.createElement("span");
    topBadge.className = "movie-badge top-badge";
    topBadge.textContent = "TOP";
    badges.appendChild(topBadge);
  }

  if (movie.is_hot) {
    const hotBadge = document.createElement("span");
    hotBadge.className = "movie-badge hot-badge";
    hotBadge.textContent = "HOT";
    badges.appendChild(hotBadge);
  }

  details.append(title, date, rating, description, badges);
  card.appendChild(details);

  return card;
}

// Display dashboard overview
function showOverview(movies) {
  const view = document.querySelector("#dashboardView");

  const totalMovies = movies.length;
  const topMovies = movies.filter((movie) => movie.is_top).length;
  const hotMovies = movies.filter((movie) => movie.is_hot).length;

  const ratings = movies
    .map((movie) => Number(movie.rating))
    .filter((rating) => Number.isFinite(rating) && rating > 0);

  const averageRating = ratings.length
    ? (
        ratings.reduce((total, rating) => total + rating, 0) / ratings.length
      ).toFixed(1)
    : "N/A";

  view.innerHTML = `
    <section class="welcome-section">
      <div>
        <p class="section-eyebrow">OVERVIEW</p>
        <h2>Welcome back, Admin</h2>
        <p>Here's what's happening with your movie collection.</p>
      </div>

      <button id="addMovieButton">+ Add New Movie</button>
    </section>

    <section class="stats-grid">
      <article class="stat-card">
        <p>Total Movies</p>
        <h2>${totalMovies}</h2>
        <span>Movies in collection</span>
      </article>

      <article class="stat-card">
        <p>Top Movies</p>
        <h2>${topMovies}</h2>
        <span>Featured movies</span>
      </article>

      <article class="stat-card">
        <p>Hot Movies</p>
        <h2>${hotMovies}</h2>
        <span>Trending movies</span>
      </article>

      <article class="stat-card">
        <p>Average Rating</p>
        <h2>${averageRating}</h2>
        <span>Based on movie ratings</span>
      </article>
    </section>

    <section class="recent-section">
      <div class="section-heading">
        <div>
          <p class="section-eyebrow">YOUR COLLECTION</p>
          <h2>Recent Movies</h2>
        </div>

        <button class="secondary-button" id="viewAllButton">
          View All Movies
        </button>
      </div>

      <div id="recentMovieList" class="movie-grid"></div>
    </section>
  `;

  const recentList = document.querySelector("#recentMovieList");

  const recentMovies = [...movies]
    .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
    .slice(0, 4);

  if (recentMovies.length === 0) {
    recentList.textContent = "No movies found. Add your first movie.";
  } else {
    recentMovies.forEach((movie) => {
      recentList.appendChild(createMovieCard(movie));
    });
  }

  document.querySelector("#viewAllButton").addEventListener("click", () => {
    showMovies(movies);
    setActiveNavigation("movies");
    document.querySelector("#pageHeading").textContent = "All Movies";
  });

  document.querySelector("#addMovieButton").addEventListener("click", () => {
    showAddMovieForm("overview");
  });
}

// Display all movies
function showMovies(movies) {
  const view = document.querySelector("#dashboardView");

  view.innerHTML = `
    <section class="movies-page">
      <div class="section-heading">
        <div>
          <p class="section-eyebrow">COLLECTION</p>
          <h2>All Movies</h2>
          <p>Manage your movie collection.</p>
        </div>

        <button id="addMovieButton">+ Add New Movie</button>
      </div>

      <div class="movie-toolbar">
        <input
          type="search"
          id="movieSearch"
          placeholder="Search movies by title..."
        >
        <span id="movieCount"></span>
      </div>

      <div id="allMovieList" class="movie-grid"></div>
    </section>
  `;

  const searchInput = document.querySelector("#movieSearch");
  const movieList = document.querySelector("#allMovieList");
  const movieCount = document.querySelector("#movieCount");

  // Display movies based on search
  function displayMovies(searchText = "") {
    movieList.innerHTML = "";

    const filteredMovies = movies.filter((movie) =>
      movie.title.toLowerCase().includes(searchText.toLowerCase()),
    );

    movieCount.textContent = `${filteredMovies.length} movies`;

    if (filteredMovies.length === 0) {
      movieList.textContent = "No matching movies found.";
      return;
    }

    filteredMovies.forEach((movie) => {
      movieList.appendChild(createMovieCard(movie));
    });
  }

  searchInput.addEventListener("input", () => {
    displayMovies(searchInput.value);
  });

  displayMovies();

  document.querySelector("#addMovieButton").addEventListener("click", () => {
    showAddMovieForm("movies");
  });
}

// Display Add Movie form
function showAddMovieForm(returnView) {
  const view = document.querySelector("#dashboardView");

  document.querySelector("#pageHeading").textContent = "Add New Movie";

  view.innerHTML = `
    <section class="add-movie-page">
      <div class="section-heading">
        <div>
          <p class="section-eyebrow">MOVIE COLLECTION</p>
          <h2>Add New Movie</h2>
          <p>Enter movie details and upload a poster.</p>
        </div>
      </div>

      <form id="addMovieForm" class="movie-form">

        <div class="form-group">
          <label for="movieTitle">Movie Title *</label>
          <input
            type="text"
            id="movieTitle"
            name="title"
            maxlength="200"
            placeholder="Enter movie title"
            required
          >
        </div>

        <div class="form-group">
          <label for="movieDescription">Description</label>
          <textarea
            id="movieDescription"
            name="description"
            maxlength="2000"
            rows="5"
            placeholder="Write a short movie description..."
          ></textarea>
        </div>

        <div class="form-group">
          <label for="releaseDate">Release Date</label>
          <input
            type="date"
            id="releaseDate"
            name="release_date"
          >
        </div>

        <div class="form-group">
          <label for="movieRating">Rating (0–10)</label>
          <input
            type="number"
            id="movieRating"
            name="rating"
            min="0"
            max="10"
            step="0.1"
            placeholder="Example: 8.5"
          >
        </div>

        <div class="form-group">
          <label for="poster">Movie Poster</label>
          <input
            type="file"
            id="poster"
            name="poster"
            accept="image/jpeg,image/png,image/webp,image/gif"
          >
          <small>Supported formats: JPEG, PNG, WEBP, GIF. Maximum size: 5MB.</small>
        </div>

        <div id="posterPreviewContainer" class="poster-preview-container" hidden>
          <p>Poster Preview</p>
          <img id="posterPreview" alt="Selected movie poster preview">
        </div>

        <div class="form-checkboxes">
          <label>
            <input type="checkbox" id="isTop">
            Mark as Top Movie
          </label>

          <label>
            <input type="checkbox" id="isHot">
            Mark as Hot Movie
          </label>
        </div>

        <p id="formMessage" role="status"></p>

        <div class="form-actions">
          <button type="button" id="cancelMovieButton" class="secondary-button">
            Cancel
          </button>

          <button type="submit" id="saveMovieButton">
            Save Movie
          </button>
        </div>

      </form>
    </section>
  `;

  const form = document.querySelector("#addMovieForm");
  const posterInput = document.querySelector("#poster");
  const previewContainer = document.querySelector("#posterPreviewContainer");
  const previewImage = document.querySelector("#posterPreview");
  const message = document.querySelector("#formMessage");
  const saveButton = document.querySelector("#saveMovieButton");

  let previewUrl = null;

  // Preview the selected poster before uploading
  posterInput.addEventListener("change", () => {
    const file = posterInput.files[0];

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      previewUrl = null;
    }

    if (!file) {
      previewContainer.hidden = true;
      previewImage.removeAttribute("src");
      return;
    }

    if (!file.type.startsWith("image/")) {
      message.textContent = "Please select a valid image file.";
      posterInput.value = "";
      previewContainer.hidden = true;
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      message.textContent = "Image size cannot exceed 5MB.";
      posterInput.value = "";
      previewContainer.hidden = true;
      return;
    }

    previewUrl = URL.createObjectURL(file);
    previewImage.src = previewUrl;
    previewContainer.hidden = false;
    message.textContent = "";
  });

  // Return to the previous dashboard section
  document.querySelector("#cancelMovieButton").addEventListener("click", () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    if (returnView === "movies") {
      document.querySelector("#pageHeading").textContent = "All Movies";
      showMovies(window.currentMovies || []);
      setActiveNavigation("movies");
    } else {
      document.querySelector("#pageHeading").textContent = "Dashboard Overview";
      showOverview(window.currentMovies || []);
      setActiveNavigation("overview");
    }
  });

  // Submit movie details and poster using FormData
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData();

    // Add movie information
    formData.append(
      "title",
      document.querySelector("#movieTitle").value.trim(),
    );
    formData.append(
      "description",
      document.querySelector("#movieDescription").value.trim(),
    );
    formData.append(
      "release_date",
      document.querySelector("#releaseDate").value,
    );
    formData.append("rating", document.querySelector("#movieRating").value);

    // Send checkbox values as strings for backend normalization
    formData.append("is_top", String(document.querySelector("#isTop").checked));

    formData.append("is_hot", String(document.querySelector("#isHot").checked));

    // Attach poster using the field name expected by Multer
    const posterFile = posterInput.files[0];

    if (posterFile) {
      formData.append("poster", posterFile);
    }

    try {
      saveButton.disabled = true;
      message.textContent = "Saving movie...";

      const response = await fetch("/api/movies", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
        body: formData,
      });

      const data = await readResponse(response);

      message.textContent = data.message || "Movie created successfully.";

      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }

      // Reload dashboard to fetch the newly created movie
      await renderDashboard();
    } catch (error) {
      message.textContent = error.message;
    } finally {
      saveButton.disabled = false;
    }
  });
}

// Update active sidebar navigation
function setActiveNavigation(activeView) {
  document.querySelectorAll(".nav-item").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === activeView);
  });
}

// Display admin dashboard
async function renderDashboard() {
  app.innerHTML = `
    <main class="admin-layout">

      <aside class="admin-sidebar">
        <div class="admin-brand">
          <span class="brand-mark">GF</span>

          <div>
            <h2>GOLDEN FRAME</h2>
            <p>ADMIN STUDIO</p>
          </div>
        </div>

        <p class="sidebar-label">WORKSPACE</p>

        <nav class="sidebar-nav">
          <button class="nav-item active" data-view="overview">
            <span>▦</span>
            Dashboard
          </button>

          <button class="nav-item" data-view="movies">
            <span>▤</span>
            All Movies
          </button>
        </nav>

        <div class="sidebar-bottom">
          <p>ACCOUNT</p>

          <button id="logoutButton" class="logout-button">
            ↪ Logout
          </button>
        </div>
      </aside>

      <section class="admin-main">

        <header class="admin-topbar">
          <div>
            <p class="topbar-label">GOLDEN FRAME / ADMIN</p>
            <h1 id="pageHeading">Dashboard Overview</h1>
          </div>

          <div class="admin-profile">
            <span class="profile-avatar">A</span>

            <div>
              <strong>Administrator</strong>
              <span>Content Manager</span>
            </div>
          </div>
        </header>

        <div class="admin-content">
          <p id="dashboardMessage">Loading movie information...</p>
          <div id="dashboardView"></div>
        </div>

      </section>
    </main>
  `;

  // Logout
  document.querySelector("#logoutButton").addEventListener("click", () => {
    sessionStorage.removeItem("adminToken");
    renderLogin();
  });

  // Fetch movies from Admin API
  try {
    const response = await fetch("/api/movies", {
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    });

    const data = await readResponse(response);
    const movies = data.movies || [];

    // Keep the latest movie list available to dashboard sections
    window.currentMovies = movies;

    document.querySelector("#dashboardMessage").textContent = "";

    showOverview(movies);

    // Sidebar navigation
    document.querySelectorAll(".nav-item").forEach((button) => {
      button.addEventListener("click", () => {
        setActiveNavigation(button.dataset.view);

        if (button.dataset.view === "movies") {
          document.querySelector("#pageHeading").textContent = "All Movies";
          showMovies(movies);
        } else {
          document.querySelector("#pageHeading").textContent =
            "Dashboard Overview";
          showOverview(movies);
        }
      });
    });
  } catch (error) {
    sessionStorage.removeItem("adminToken");
    renderLogin();
    alert(error.message);
  }
}

// Check login status when the app loads
if (getToken()) {
  renderDashboard();
} else {
  renderLogin();
}
