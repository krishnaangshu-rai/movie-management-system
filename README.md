# Movie Management System

A full-stack Movie Management System built using a **pnpm monorepo**, **Turborepo**, **Node.js**, **Express**, **TypeScript**, **PostgreSQL**, and **Vanilla JavaScript**.

The project contains two backend APIs and a frontend application. Administrators can manage movies through the Admin API, while users can browse the available movie collection through the frontend.

## Features

### Admin API
- Create new movies
- Retrieve all movies
- Update existing movies
- Delete movies
- Mark movies as Top Movies
- Mark movies as Hot Movies
- Input validation and error handling

### User API
- Retrieve movies from PostgreSQL
- Provide movie data to the frontend
- Read-only access to the movie collection

### Frontend
- Display movies fetched from the User API
- Search movies by title
- Filter All Movies, Top Movies, and Hot Movies
- View detailed movie information in a modal
- Responsive layout for different screen sizes
- Black and gold cinematic theme

## Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| TypeScript | Backend development |
| Express.js | API development |
| PostgreSQL | Relational database |
| pg | PostgreSQL database connection |
| Vanilla JavaScript | Frontend functionality |
| HTML & CSS | Frontend structure and styling |
| Vite | Frontend development server |
| pnpm | Package management and workspaces |
| Turborepo | Monorepo task management |

## Project Structure

```text
movie-management-system/
│
├── apps/
│   ├── admin-api/
│   │   └── src/
│   │       ├── config/
│   │       ├── movies/
│   │       │   ├── movie.controller.ts
│   │       │   ├── movie.repository.ts
│   │       │   ├── movie.router.ts
│   │       │   └── movie.service.ts
│   │       ├── app.ts
│   │       └── server.ts
│   │
│   ├── user-api/
│   │   └── src/
│   │       ├── config/
│   │       ├── movies/
│   │       │   ├── movie.controller.ts
│   │       │   ├── movie.repository.ts
│   │       │   ├── movie.router.ts
│   │       │   └── movie.service.ts
│   │       ├── app.ts
│   │       └── server.ts
│   │
│   └── frontend/
│       ├── src/
│       │   ├── main.js
│       │   └── style.css
│       └── index.html
│
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── turbo.json
├── tsconfig.base.json
└── .gitignore
```

## Architecture

The project follows a Repository, Service, and Controller architecture.

```text
                 FRONTEND
                    |
                    v
                 USER API
                    |
                    v
                CONTROLLER
                    |
                    v
                 SERVICE
                    |
                    v
                REPOSITORY
                    |
                    v
                POSTGRESQL


              ADMIN API
                    |
                    v
                CONTROLLER
                    |
                    v
                 SERVICE
                    |
                    v
                REPOSITORY
                    |
                    v
                POSTGRESQL
```

### Backend Layers

**1. Controller**

Receives HTTP requests, validates incoming data, calls the service, and sends HTTP responses.

**2. Service**

Contains the application logic and communicates with the repository.

**3. Repository**

Handles database queries and communicates directly with PostgreSQL using the `pg` module.

**4. Router**

Defines API endpoints and connects HTTP routes to their respective controllers.

## Database Setup

This project uses PostgreSQL.

### 1. Create the database

```sql
CREATE DATABASE movie_management;
```

### 2. Connect to the database

```sql
\c movie_management
```

### 3. Create the movies table

```sql
CREATE TABLE movies (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    poster_url TEXT,
    release_date DATE,
    rating DECIMAL(3, 1),
    is_top BOOLEAN DEFAULT FALSE,
    is_hot BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 4. Configure the database connection

Update the PostgreSQL connection settings in:

- `apps/admin-api/src/config/db.ts`
- `apps/user-api/src/config/db.ts`

Make sure the database name, username, host, and port match your local PostgreSQL configuration.

## Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js
- pnpm
- PostgreSQL

### 1. Clone the repository

```bash
git clone https://github.com/krishnaangshu-rai/movie-management-system.git
```

### 2. Navigate to the project

```bash
cd movie-management-system
```

### 3. Install dependencies

```bash
pnpm install
```

### 4. Set up PostgreSQL

Create the database and movies table using the SQL commands provided above.

### 5. Start all applications

```bash
pnpm dev
```

This starts all three applications through Turborepo.

| Application | URL |
|---|---|
| Admin API | http://localhost:4000 |
| User API | http://localhost:4001 |
| Frontend | http://localhost:5173 |

## API Endpoints

### Admin API

Base URL: `http://localhost:4000/api/movies`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Retrieve all movies |
| POST | `/` | Create a movie |
| PUT | `/:id` | Update a movie |
| DELETE | `/:id` | Delete a movie |

### User API

Base URL: `http://localhost:4001/api/movies`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Retrieve all movies |

## Build

To build all applications:

```bash
pnpm build
```

## Testing

The Admin API and User API were tested through CRUD operations and API integration.

The following operations were verified:

- Create a movie through Admin API
- Retrieve the movie through Admin API
- Retrieve the same movie through User API
- Update the movie through Admin API
- Verify updated data through User API
- Delete the movie through Admin API
- Verify that the deleted movie is no longer available through User API

The Admin API and User API were manually tested using `curl` commands and browser requests.

The following operations were verified:

- Create a movie through Admin API
- Retrieve movies through Admin API
- Retrieve the same movies through User API
- Update a movie through Admin API
- Verify updated data through User API
- Delete a movie through Admin API
- Verify that the deleted movie is no longer available through User API

Additional validation and security checks were performed:

- Invalid rating values were rejected
- Unexpected request fields were rejected
- Invalid movie IDs were rejected
- SQL injection-style input was safely stored as plain text using parameterized queries
- Oversized JSON requests were rejected with HTTP 413
- User API database permissions were verified as read-only

The frontend was manually tested for movie loading, search, filters, movie details modal, scrolling, and responsive layout.

**Build Result:** All 3 applications built successfully using `pnpm build`.

The frontend was also manually tested for movie loading, search, filters, movie details modal, scrolling, and responsive layout.

## Key Concepts Practiced

- Monorepo architecture
- pnpm workspaces
- Turborepo
- REST API development
- Express.js and TypeScript
- PostgreSQL database integration
- SQL queries using the `pg` module
- Repository, Service, and Controller pattern
- Frontend and backend integration
- CRUD operations
- API validation and error handling
- Git and GitHub

## Author

**Krishnaangshu Rai**

GitHub: https://github.com/krishnaangshu-rai

---

This project was developed as a practical learning project to understand monorepo architecture, backend API development, database integration, and frontend-backend communication.