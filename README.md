# Team Task Manager Backend

This backend is built with Node.js, Express, MongoDB, and JWT authentication for a full-stack task management system.

## Features

- User registration and login
- JWT authentication
- Admin and Member roles
- Project management with membership
- Task creation, assignment, status updates
- Dashboard statistics endpoint
- MongoDB/Mongoose data modeling
- CORS enabled for frontend integration

## Setup

1. Install dependencies:

```bash
cd server
npm install
```

2. Create environment variables:

```bash
cp .env.example .env
```

3. Update `.env` with your MongoDB URI and JWT secret.

4. Start the server in development mode:

```bash
npm run dev
```

5. The API runs on `http://localhost:5000` by default.

## API Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/projects`
- `POST /api/projects`
- `PUT /api/projects/:id`
- `DELETE /api/projects/:id`
- `GET /api/tasks`
- `POST /api/tasks`
- `PUT /api/tasks/:id`
- `PATCH /api/tasks/:id/status`
- `DELETE /api/tasks/:id`
- `GET /api/dashboard/stats`

## Deployment

This backend is ready for Railway deployment. Use environment variables for `MONGO_URI`, `JWT_SECRET`, `PORT`, and `CLIENT_URL`.
