# FocusFlow

FocusFlow is a full-stack productivity workspace for managing projects and tasks. It includes a React dashboard, Kanban board, due-date calendar, focus timer, and JWT-authenticated REST API backed by PostgreSQL.

## Features

- Register and sign in with JWT authentication and bcrypt password hashing.
- Create, edit, delete, search, filter, sort, and prioritize tasks.
- Organize tasks into projects and track task status.
- View task counts on the dashboard and move tasks between Kanban columns.
- See due dates in a monthly calendar.
- Use the focus, short-break, and long-break timer.
- Switch between light and dark themes.

The AI Assistant page is currently a placeholder; no AI provider or assistant API is configured.

## Tech stack

- Frontend: React 19, Vite, React Router, plain CSS
- Backend: Node.js, Express
- Database: PostgreSQL (`pg`)
- Authentication: JWT and bcrypt

## Requirements

- Node.js supported by the installed Vite version
- npm
- PostgreSQL

## Local setup

Run commands from the repository root unless noted otherwise.

### 1. Create the database

Create a PostgreSQL database named `focusflow` (or choose another name and update the environment configuration). Apply the provided schema to an empty database:

```powershell
createdb -U postgres focusflow
psql -U postgres -d focusflow -f backend\db\schema.sql
```

If `createdb` is unavailable, create the database using `psql` or your PostgreSQL GUI, then run the schema command. The schema uses `CREATE TABLE IF NOT EXISTS` and does not drop existing tables. Back up important data before applying schema changes.

### 2. Configure and start the backend

In PowerShell:

```powershell
Copy-Item backend\.env.example backend\.env
```

Edit `backend/.env` and set `PGPASSWORD` and a private, randomly generated `JWT_SECRET`. For a hosted PostgreSQL instance, configure `DATABASE_URL` instead of the `PG*` connection values, and set the appropriate SSL options. Do not commit `.env` files or production secrets.

Install dependencies and start the API:

```powershell
cd backend
npm install
npm run dev
```

The API listens on port `5000` by default. Check `http://localhost:5000/api/health` for API and database status.

### 3. Configure and start the frontend

Open a second terminal at the repository root:

```powershell
Copy-Item frontend\.env.example frontend\.env
cd frontend
npm install
npm run dev
```

The frontend runs at the Vite URL printed in the terminal (usually `http://localhost:5173`). `VITE_API_URL` defaults to `http://localhost:5000/api`; change it in `frontend/.env` if the API is hosted elsewhere.

Register an account in the app to get started.

## API overview

All application endpoints are under `/api`. Task, project, and dashboard routes require `Authorization: Bearer <token>`.

| Area | Routes |
| --- | --- |
| Authentication | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Tasks | `GET /tasks`, `POST /tasks`, `PATCH /tasks/:id`, `DELETE /tasks/:id` |
| Projects | `GET /projects`, `POST /projects`, `PATCH /projects/:id`, `DELETE /projects/:id` |
| Dashboard | `GET /dashboard/stats` |
| Health | `GET /health` |

Task listing supports `search`, `status`, `priority`, `projectId`, `sortBy`, and `order` query parameters.

## Checks

Run the frontend lint and production build from `frontend/`:

```powershell
npm run lint
npm run build
```

The backend currently has no automated test script. Start it with the local environment configured and use `/api/health` to verify its database connection.
