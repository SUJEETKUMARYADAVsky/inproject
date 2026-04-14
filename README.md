# Backend Developer Intern Assignment

Full-stack submission project implementing:
- Scalable REST API with JWT auth and RBAC
- Task CRUD entity with validation and error handling
- API versioning (`/api/v1`) and Swagger docs (`/api-docs`)
- Basic React UI to register/login and test protected CRUD APIs

## Tech Stack

### Backend
- Node.js + Express + TypeScript
- MongoDB + Mongoose
- JWT authentication + `bcryptjs` password hashing
- `express-validator` for validation
- `helmet`, `cors`, `express-mongo-sanitize` for security hardening
- Swagger UI for API documentation

### Frontend
- React + TypeScript + Vite
- Fetch API client with token-based requests

## Project Structure

- `backend`: REST API (auth, RBAC, tasks, docs)
- `frontend`: Simple testing UI for API workflows

## Setup Instructions

## 1) Backend setup

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Backend runs on `http://localhost:5000` by default.

### Backend environment variables

- `PORT`: API port (default `5000`)
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: JWT signing secret
- `JWT_EXPIRES_IN`: Token expiry (example: `1d`)
- `FRONTEND_ORIGIN`: Allowed CORS origin (default `http://localhost:5173`)
- `ADMIN_REGISTRATION_KEY`: Required only when registering admin accounts

## 2) Frontend setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs on `http://localhost:5173` by default.

## API Documentation

- Swagger UI: `http://localhost:5000/api-docs`
- Health check: `http://localhost:5000/health`

## Implemented API Endpoints (v1)

### Auth
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me` (protected)

### Tasks
- `POST /api/v1/tasks` (protected)
- `GET /api/v1/tasks` (protected, current user)
- `GET /api/v1/tasks/all` (protected, admin only)
- `GET /api/v1/tasks/:id` (protected, owner/admin)
- `PATCH /api/v1/tasks/:id` (protected, owner/admin)
- `DELETE /api/v1/tasks/:id` (protected, owner/admin)

## Database Schema (MongoDB)

### User
- `name: string`
- `email: string (unique)`
- `password: string (hashed)`
- `role: "user" | "admin"`
- timestamps

### Task
- `title: string`
- `description: string`
- `completed: boolean`
- `owner: ObjectId (ref User)`
- timestamps

## Security Notes

- Passwords hashed with bcrypt (`saltRounds=12`)
- JWT bearer auth for protected routes
- Role-based authorization middleware
- Input validation/sanitization via `express-validator`
- NoSQL injection mitigation via `express-mongo-sanitize`
- Basic secure headers via `helmet`

## Scalability Note

Current structure is module-friendly and can scale by:
- Splitting auth/task modules into separate services (microservices)
- Adding Redis for caching frequently requested task queries
- Moving auth/session workloads behind an API gateway
- Running multiple backend replicas behind a load balancer
- Introducing centralized logging and monitoring (e.g., ELK/OpenTelemetry)

## Build Validation

```bash
cd backend && npm run build
cd ../frontend && npm run build
```

Both builds pass in this submission.
