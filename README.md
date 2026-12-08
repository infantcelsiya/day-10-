# Pulseworks AI

A full-stack workspace for team tasks, file attachments, AI summaries, notifications, and private realtime chat.

## Requirements

- Node.js 20.19+ (Node 22+ recommended) and npm
- MongoDB (local or MongoDB Atlas)
- A Cloudinary account for task attachments
- A Gemini API key for AI task summaries

## Setup

1. Install dependencies from the project root:

   ```sh
   npm run install:all
   ```

2. In PowerShell, copy `backend/.env.example` to `backend/.env`:

   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```

   Then set `MONGODB_URI`, a long random `JWT_SECRET`, `CLIENT_URL`, and your Cloudinary and Gemini credentials in `backend\.env`.
3. In a terminal, start both servers from the project root:

   ```sh
   npm run dev
   ```

   Frontend: `http://localhost:5173`  
   Backend health check: `http://localhost:5000/api/health`

4. Register your account. New accounts are members. To provision the first administrator, use:

   ```powershell
   npm --prefix backend run create-admin -- --name "Workspace Admin" --email admin@example.com --password "Use-a-strong-password"
   ```

   This creates an administrator only if that email is not already registered. Keep the password private and change it after signing in.

## API tests

Run the backend API tests with:

```sh
npm test --prefix backend
```

The current API exposes Register, Login, and Dashboard routes; there is no Analytics API route in this project yet.

## Environment variables

See `backend/.env.example`. Secrets are used only by the backend and must never be placed in frontend environment variables. `VITE_API_URL` may be set in `frontend/.env` if the API is hosted at a different URL.

## Included features

- Registration, login, logout, current-user lookup, password hashing, JWT HttpOnly cookie authentication
- Backend role checks for admin and member routes, plus task visibility/ownership rules
- Dashboard counts and recent tasks; task create/read/update/delete, title search, status filter, priority/due-date sorting
- Admin user management and task assignment
- Cloudinary uploads with file type and 5 MB size validation
- Gemini-backed task summaries (requires `GEMINI_API_KEY`)
- Socket.IO authenticated private messaging and assignment/update notifications; persisted message history and notifications
- Helmet, strict CORS origin, request validation, auth/AI rate limits, Winston logging, and centralized error responses

If Cloudinary or Gemini credentials are not configured, those endpoints return a clear service-configuration error; the rest of the application remains usable.
