# Note — Backend Service

A concise backend service for managing users, profiles, and notes. Built with Express, Prisma, and Cloudinary for handling profile image uploads.

## Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Database (Prisma)](#database-prisma)
- [Running the Service](#running-the-service)
- [API Endpoints](#api-endpoints)
- [Cloudinary Test Script](#cloudinary-test-script)
- [Testing](#testing)
- [Troubleshooting & Notes](#troubleshooting--notes)
- [Contributing](#contributing)
- [License](#license)

## Features
- User authentication with JWT
- Create, read, update, delete profiles and notes
- Profile image uploads stored on Cloudinary and saved as URLs in the database

## Tech Stack
- Node.js + Express
- Prisma ORM with PostgreSQL
- Cloudinary for media storage
- Multer for multipart form handling

## Prerequisites
- Node.js 16+ installed
- A PostgreSQL database (local or hosted)
- A Cloudinary account (cloud name, API key, API secret)

## Installation
1. Install dependencies:

```bash
npm install
```

2. Generate the Prisma client (after configuring `DATABASE_URL`):

```bash
npx prisma generate
```

## Environment Variables
Create a `.env` file in the project root with the following values:

```env
DATABASE_URL=postgresql://user:pass@host:port/dbname
NODE_ENV=development
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
CLOUDINARY_CLOUD_NAME=yourcloudname
CLOUDINARY_API_KEY=yourkey
CLOUDINARY_API_SECRET=yoursecret
```

Keep secrets out of source control and use a secrets manager for production.

## Database (Prisma)
- Create and apply migrations during development:

```bash
npx prisma migrate dev --name init
```

- For production deployment, use:

```bash
npx prisma migrate deploy
```

## Running the Service

Start the development server:

```bash
npm run dev
```

The server entrypoint is `src/server.js`.

## API Endpoints
All profile routes require a valid JWT in the `Authorization: Bearer <TOKEN>` header.

- POST /profile — create profile
  - Accepts `multipart/form-data` with fields:
    - `userName` (string, required)
    - `Bio` (string, required)
    - `profileImage` (file, optional)
  - The server uploads `profileImage` to Cloudinary and stores the resulting URL on the `Profile.profileImage` field.

- GET /profile — get current user's profile

- PATCH /profile — update current user's profile
  - Accepts either `multipart/form-data` (for file uploads) or JSON.

### Example — create profile with image

```bash
curl -X POST http://localhost:3000/profile \
  -H "Authorization: Bearer <TOKEN>" \
  -F "userName=YourName" \
  -F "Bio=Short bio" \
  -F "profileImage=@/path/to/image.jpg"
```

Replace `<TOKEN>` with a valid JWT and `localhost:3000` with your host/port.

## Cloudinary Test Script
The repository includes a small one-off script to verify Cloudinary credentials and upload a 1x1 PNG:

```bash
node -r dotenv/config scripts/test-cloudinary.js
```

This prints the uploaded image URL to stdout if successful.

## Health Checks
Two endpoints are provided for service health monitoring:

- `GET /health` — returns service status, uptime, memory usage, and a basic DB connectivity check.
- `GET /healthz` — readiness probe; returns `200` if the application can reach the database, `503` otherwise.

Example:

```bash
curl http://localhost:8080/health
curl http://localhost:8080/healthz
```

## Testing
- There are no unit tests configured yet. For manual verification:
  - Use the Cloudinary test script above to confirm credentials.
  - Use the API examples to test profile creation and image upload.

## Full API Reference
Base URL (development): `http://localhost:8080/api/v1`

Authentication: All protected endpoints require a JWT in the header:

```
Authorization: Bearer <TOKEN>
```

### Auth
- **POST /auth/register** — create a new user
  - Content-Type: `application/json`
  - Body: `{ "email": "user@example.com", "password": "password" }`
  - Success: `201` with JSON `{ success: true, data: { id, email }, token }`

- **POST /auth/login** — authenticate and obtain token
  - Content-Type: `application/json`
  - Body: `{ "email": "user@example.com", "password": "password" }`
  - Success: `200` with JSON `{ success: true, data: { id, email }, token }`

- **POST /auth/logout** — clears auth cookie (if used)
  - Success: `200` `{ success: true, message: "Logged out successfully" }`

### Profile
- **POST /profile** — create profile (authenticated)
  - Accepts `multipart/form-data` (to upload `profileImage`) or JSON.
  - Fields: `userName` (string, required), `Bio` (string, required), `profileImage` (file, optional)
  - Server uploads `profileImage` to Cloudinary and sets `profileImage` to the returned URL.
  - Example (multipart):

```bash
curl -X POST http://localhost:8080/api/v1/profile \
  -H "Authorization: Bearer <TOKEN>" \
  -F "userName=YourName" \
  -F "Bio=Short bio" \
  -F "profileImage=@/path/to/image.jpg"
```

  - Success: `201` with JSON `{ success: true, profile: { id, userId, userName, profileImage, Bio } }`

- **GET /profile** — get current user's profile (authenticated)
  - Success: `200` with JSON `{ success: true, profile: {...} }`

- **PATCH /profile** — update profile (authenticated)
  - Accepts `multipart/form-data` (for replacing `profileImage`) or JSON.
  - Body: any of `{ userName, Bio, profileImage }` (profileImage as file when multipart)
  - Success: `200` with JSON `{ success: true, profile: {...} }`

### Notes
- **GET /note** — list all notes for the authenticated user
  - Success: `200` with JSON `{ success: true, data: [ { id, title, content, isCompleted } ] }`

- **POST /note** — create a note (authenticated)
  - Content-Type: `application/json`
  - Body: `{ "title": "My note", "content": "..." }`
  - Success: `201` with JSON `{ success: true, data: { id, title, content, isCompleted, userId } }`

- **PATCH /note/:id** — update a note (authenticated)
  - Content-Type: `application/json`
  - Body: fields to update (e.g. `{ "title": "new title", "isCompleted": true }`)
  - Success: `200` with JSON `{ success: true, data: { ...updated note... } }`

- **DELETE /note/:id** — delete a note (authenticated)
  - Success: `200` with JSON `{ success: true, message: "Note deleted successfully" }`

## Validation and Middleware
- Input validation is handled with Zod schemas in `src/validators`:
  - `src/validators/authValidator.js` — request schemas for register/login
  - `src/validators/profileValidator.js` — profile create/update schemas
- Authentication middleware: `src/middleware/authMiddleware.js` (JWT verification)
- Rate limiting middleware for login: `src/middleware/retlimtMiddleware.js`
- File uploads: `src/middleware/uploadMiddleware.js` — uploads file to Cloudinary and sets `req.body.profileImage` to the URL before controller logic.

## Developer Scripts
- `npm run dev` — start development server with `nodemon` (entry: `src/server.js`)
- `scripts/test-cloudinary.js` — quick Cloudinary connectivity test
- `scripts/e2e-test.sh` — end-to-end script: starts server, registers a user, uploads a profile, creates/updates/deletes a note (be careful: it starts the server and kills it).

## Examples — Typical Flows

1) Register -> Login -> Create profile -> Create note

2) Login -> Create note -> List notes -> Update note -> Delete note

## Developer Guide
This section helps contributors set up a local development environment and follow the project's conventions.

### Local setup
1. Clone the repository and install dependencies:

```bash
git clone <repo-url>
cd note
npm install
```

2. Create a `.env` file in the project root (see [Environment Variables](#environment-variables)).

3. Generate Prisma client and apply migrations (development):

```bash
npx prisma generate
npx prisma migrate dev --name init
```

4. Start the dev server:

```bash
npm run dev
```

### Useful scripts
- `npm run dev` — start server with `nodemon`.
- `node -r dotenv/config scripts/test-cloudinary.js` — verify Cloudinary credentials.
- `./scripts/e2e-test.sh` — run end-to-end script (starts server, runs flows, then stops server).

### Project structure (high level)
- `src/` — application source
  - `controllers/` — request handlers
  - `routes/` — route definitions
  - `middleware/` — Express middleware (auth, upload, rate limit)
  - `validators/` — Zod schemas for request validation
  - `utils/` — utilities (Cloudinary, token generation)
  - `config/` — DB and environment configuration

### Adding a new API endpoint
1. Add validation schema in `src/validators`.
2. Implement controller in `src/controllers`.
3. Add route in `src/routes` and register it in `src/app.js` (under `/api/v1`).
4. Add tests (unit/integration) and update README examples.

### Debugging & development tips
- Use `nodemon` (`npm run dev`) to auto-reload while developing.
- Enable Prisma Studio to inspect data:

```bash
npx prisma studio
```

- Use `node --inspect` with your IDE for breakpoint debugging.

### Coding conventions & PR checklist
- Project uses ES Modules (`type: module` in `package.json`). Keep imports/exports consistent.
- Keep functions small and single-responsibility. Prefer explicit error handling and return consistent JSON shapes.

PR checklist:
- Branch from `main`, use descriptive branch name.
- Add/update tests where applicable.
- Run `npm test` (if tests exist) and `npx prisma generate` when schema changes.
- Add changelog entry or update README when adding/removing endpoints.


## Open Items / Improvements
- Add unit and integration tests (Jest/Mocha) and wire into CI
- Add startup env validation and fail-fast when required env vars are missing
- Add structured logging and request tracing for production


## Troubleshooting & Notes
- Ensure `CLOUDINARY_*` env variables are set before starting the server.
- Prisma schema already contains a `profileImage: String` field on the `Profile` model; no schema changes required for storing Cloudinary URLs.
- Consider adding server-side validation to fail fast when required env vars are missing.

## Contributing
- Fork the repository, implement features on a branch, add tests, and open a pull request.

## License
ISC
