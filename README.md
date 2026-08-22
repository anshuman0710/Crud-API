# FlyRank Task CRUD API

Simple Task CRUD API for the FlyRank backend internship. The project uses Node.js and Express, stores data in PostgreSQL, and supports containerized execution with Docker Compose.

## Tech Stack

- Node.js
- Express
- PostgreSQL
- Docker and Docker Compose
- Swagger UI

## Prerequisites

- Node.js 18+ (recommended: 20+)
- npm
- Docker Desktop (or Docker Engine + Compose)

## Local Setup (Without Docker)

1. Install dependencies:

	```bash
	npm install
	```

2. Create your environment file from the example:

	```bash
	cp .env.example .env
	```

	On Windows PowerShell:

	```powershell
	Copy-Item .env.example .env
	```

3. Ensure PostgreSQL is running locally and `.env` contains:

	```env
	DATABASE_URL=postgres://postgres:dev@localhost:5432/tasks
	```

4. Start the API:

	```bash
	npm start
	```

5. Open Swagger:

	`http://localhost:3000/api-docs`

## Run With Docker Compose

From the project root, run:

```bash
docker compose up --build
```

This starts:

- `db`: PostgreSQL database
- `app`: Node.js API

The API service uses `DATABASE_URL=postgres://postgres:dev@db:5432/tasks`, where `db` is the Docker Compose service hostname.

## API Endpoints

| Method | Endpoint      | Behavior |
|--------|---------------|----------|
| GET    | `/`           | Welcome message |
| GET    | `/health`     | 200 status check |
| GET    | `/tasks`      | 200 list of tasks |
| GET    | `/tasks/:id`  | 200 task or 404 |
| POST   | `/tasks`      | 201 created, 400 invalid/missing title |
| PUT    | `/tasks/:id`  | 200 updated, 400 invalid body, 404 if missing |
| DELETE | `/tasks/:id`  | 204 empty body, 404 if missing |

## Example POST Request

```bash
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Read PostgreSQL docs","done":false}'
```

## Database Initialization

On startup, the app:

1. Connects to PostgreSQL
2. Creates the `tasks` table if it does not exist
3. Seeds exactly three default tasks only when the table is empty:
	- Learn Node.js
	- Build CRUD API
	- Submit Assignment

## Data Persistence

Docker Compose uses a named volume (`postgres_data`) for PostgreSQL storage, so task data persists across container restarts.

## Swagger

- Swagger UI: `http://localhost:3000/api-docs`

## Useful Docker Commands

```bash
docker compose up --build
docker compose down
docker compose down -v
docker compose ps
docker compose logs
```