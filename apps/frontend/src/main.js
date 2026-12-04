// Load the CSS file
import "./style.css";

// Get the movie container
const moviesContainer = document.getElementById("movies-container");

// Get all filter buttons
const filterButtons = document.querySelectorAll(".filter-button");

// Get the search input
const searchInput = document.getElementById("movie-search");

// Get modal elements
const movieModal = document.getElementById("movie-modal");
const closeModalButton = document.getElementById("close-modal");
const modalPoster = document.getElementById("modal-poster");
const modalTitle = document.getElementById("modal-title");
const modalRating = document.getElementById("modal-rating");
const modalRelease = document.getElementById("modal-release");
const modalLabels = document.getElementById("modal-labels");
const modalDescription = document.getElementById("modal-description");

// Store all movies received from the API
let allMovies = [];

// Store the currently selected category
let currentFilter = "all";

// Open modal with selected movie details
const openMovieModal = (movie) => {
  // Set movie poster
  modalPoster.src = movie.poster_url || "";
  modalPoster.alt = movie.title;

  // Set movie title
  modalTitle.textContent = movie.title;

  // Set movie rating
  modalRating.textContent =
    movie.rating !== null && movie.rating !== undefined
      ? `★ ${movie.rating}/10`
      : "Not rated";

  // Format release date
  modalRelease.textContent = movie.release_date
    ? new Date(movie.release_date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "UTC",
      })
    : "Release date unavailable";

  // Clear previous movie labels
  modalLabels.innerHTML = "";

  // Add TOP label when applicable
  if (movie.is_top) {
    const topLabel = document.createElement("span");
    topLabel.className = "movie-tag";
    topLabel.textContent = "TOP";
    modalLabels.appendChild(topLabel);
  }

  // Add HOT label when applicable
  if (movie.is_hot) {
    const hotLabel = document.createElement("span");
    hotLabel.className = "movie-tag hot-tag";
    hotLabel.textContent = "HOT";
    modalLabels.appendChild(hotLabel);
  }

  // Set movie description
  modalDescription.textContent =
    movie.description || "No description available.";

  // Show the modal
  movieModal.classList.add("active");

  // Prevent background scrolling while modal is open
  document.body.style.overflow = "hidden";
};

// Close movie modal
const closeMovieModal = () => {
  // Hide the modal
  movieModal.classList.remove("active");

  // Allow background scrolling again
  document.body.style.overflow = "";
};

// Close modal using close button
closeModalButton.addEventListener("click", closeMovieModal);

// Close modal when clicking outside the content
movieModal.addEventListener("click", (event) => {
  if (event.target === movieModal) {
    closeMovieModal();
  }
});

// Close modal using Escape key
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeMovieModal();
  }
});

// Display movies based on category and search
const displayMovies = () => {
  // Clear existing movie cards
  moviesContainer.innerHTML = "";

  // First, filter movies by category
  let filteredMovies = allMovies;

  if (currentFilter === "top") {
    filteredMovies = filteredMovies.filter((movie) => movie.is_top);
  }

  if (currentFilter === "hot") {
    filteredMovies = filteredMovies.filter((movie) => movie.is_hot);
  }

  // Get the search text and convert it to lowercase
  const searchTerm = searchInput.value.trim().toLowerCase();

  // Filter movies by title
  filteredMovies = filteredMovies.filter((movie) =>
    movie.title.toLowerCase().includes(searchTerm),
  );

  // Show message if no movies match
  if (filteredMovies.length === 0) {
    moviesContainer.textContent = "No movies found.";
    return;
  }

  // Create a card for each movie
  filteredMovies.forEach((movie) => {
    // Create the main movie card
    const movieCard = document.createElement("div");
    movieCard.className = "movie-card";

    // Make the card open its movie details
    movieCard.addEventListener("click", () => {
      openMovieModal(movie);
    });

    // Create the poster container
    const posterSection = document.createElement("div");
    posterSection.className = "poster-section";

    // Create the poster image
    const poster = document.createElement("img");
    poster.src = movie.poster_url || "";
    poster.alt = movie.title;
    poster.className = "movie-poster";

    // Create the poster overlay
    const posterOverlay = document.createElement("div");
    posterOverlay.className = "poster-overlay";

    // Add poster elements
    posterSection.appendChild(poster);
    posterSection.appendChild(posterOverlay);

    // Create movie title
    const title = document.createElement("h2");
    title.className = "movie-title";
    title.textContent = movie.title;

    // Create movie rating
    const rating = document.createElement("span");
    rating.className = "movie-rating";
    rating.textContent =
      movie.rating !== null && movie.rating !== undefined
        ? `★ ${movie.rating}/10`
        : "Not rated";

    // Create movie labels
    const labels = document.createElement("div");
    labels.className = "movie-labels";

    // Add TOP label when applicable
    if (movie.is_top) {
      const topLabel = document.createElement("span");
      topLabel.className = "movie-tag";
      topLabel.textContent = "TOP";
      labels.appendChild(topLabel);
    }

    // Add HOT label when applicable
    if (movie.is_hot) {
      const hotLabel = document.createElement("span");
      hotLabel.className = "movie-tag hot-tag";
      hotLabel.textContent = "HOT";
      labels.appendChild(hotLabel);
    }

    // Create movie description
    const description = document.createElement("p");
    description.className = "movie-description";
    description.textContent = movie.description || "No description available.";

    // Add all elements to the movie card
    movieCard.appendChild(posterSection);
    movieCard.appendChild(title);
    movieCard.appendChild(rating);
    movieCard.appendChild(labels);
    movieCard.appendChild(description);

    // Display the completed movie card
    moviesContainer.appendChild(movieCard);
  });
};

// Fetch movies from the User API
const fetchMovies = async () => {
  try {
    // Request movies from the backend
    const response = await fetch("http://localhost:4001/api/movies");

    // Check for API errors
    if (!response.ok) {
      throw new Error("Failed to fetch movies");
    }

    // Convert response into JavaScript data
    const data = await response.json();

    // Store movies for filtering and searching
    allMovies = data.movies || [];

    // Display all movies initially
    displayMovies();
  } catch (error) {
    // Handle API errors
    console.error("Error fetching movies:", error);
    moviesContainer.textContent = "Failed to load movies.";
  }
};

// Handle category filter button clicks
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    // Update the selected category
    currentFilter = button.dataset.filter;

    // Remove active style from all buttons
    filterButtons.forEach((item) => {
      item.classList.remove("active");
    });

    // Highlight the selected button
    button.classList.add("active");

    // Display movies using the selected filter and search
    displayMovies();
  });
});

// Handle search input while typing
searchInput.addEventListener("input", () => {
  // Refresh movies using the current search text
  displayMovies();
});

// Load movies when the page opens
fetchMovies();
