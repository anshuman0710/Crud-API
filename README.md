# FlyRank Task CRUD API

Backend API built for the FlyRank internship. The project provides task CRUD operations, PostgreSQL persistence, Dockerized runtime, and Supabase authentication with JWT-protected routes.

## Features

- Task CRUD API
- PostgreSQL database
- Docker and Docker Compose support
- Supabase Authentication
- JWT verification middleware
- Public and protected routes
- Swagger API documentation

## Tech Stack

- Node.js
- Express
- PostgreSQL
- Supabase Auth
- Docker and Docker Compose
- Swagger UI

## Prerequisites

- Node.js 18+ (recommended 20+)
- npm
- Docker Desktop (optional, for containerized run)
- Supabase project

## Setup

1. Clone repository.
2. Install dependencies:

   npm install

3. Create a Supabase project.
4. From Supabase project settings, copy:
   - Project URL
   - anon public key
5. Create environment file from template:

   On Linux/macOS:
   cp .env.example .env

   On Windows PowerShell:
   Copy-Item .env.example .env

6. Fill values in .env:

   DATABASE_URL=postgres://postgres:dev@localhost:5432/tasks
   SUPABASE_URL=your_supabase_project_url
   SUPABASE_KEY=your_supabase_anon_key
   PORT=3000

7. Run application:

   npm start

## Docker Run

Run both Node.js app and PostgreSQL with one command:

docker compose up --build

PostgreSQL data persists using the named Docker volume postgres_data.

## Core Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | / | Welcome message |
| GET | /health | Health check |
| GET | /tasks | List tasks |
| GET | /tasks/:id | Get task by id |
| POST | /tasks | Create task |
| PUT | /tasks/:id | Update task |
| DELETE | /tasks/:id | Delete task |

## Authentication Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /auth/signup | Register user with Supabase |
| POST | /auth/login | Login and get access token |
| POST | /auth/logout | Logout current user (protected) |
| GET | /public/info | Public route |
| GET | /protected/profile | Protected user profile |
| GET | /protected/dashboard | Protected dashboard |

## Authorization Header

Use this header for protected routes:

Authorization: Bearer <access_token>

## Authentication Notes

- Passwords are managed by Supabase Auth.
- This API does not store passwords in PostgreSQL.
- Supabase issues JWT access tokens.
- Reusable middleware verifies token validity before protected routes run.

## Swagger

Swagger UI is available at:

http://localhost:3000/api-docs

In Swagger:
1. Call signup or login.
2. Copy access_token.
3. Click Authorize.
4. Paste the token value for bearer auth.
5. Call protected routes.

## Useful Commands

docker compose up --build
docker compose down
docker compose down -v
docker compose ps
docker compose logs