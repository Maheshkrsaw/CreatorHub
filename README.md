# CreatorHub

**All-in-One Creator Toolkit – Create, Optimize and Publish Better Content.**

CreatorHub is a MERN-based creator workspace for media processing, AI-assisted publishing tools, analytics, and subscription-aware usage limits.

## Requirements
- Node.js 20.19+ or 22.12+
- npm 10+
- MongoDB local instance or MongoDB Atlas connection string
- FFmpeg and FFprobe for media processing (install separately)

## Setup
1. Copy `server/.env.example` to `server/.env` and fill in the values.
2. Install dependencies from the repository root: `npm install`.
3. Start both apps: `npm run dev`.
4. Frontend: http://localhost:5173
5. Backend health: http://localhost:5000/api/health

### Authentication setup
- Set `MONGODB_URI` to a running MongoDB database.
- Replace the sample `JWT_SECRET` with a unique random value of at least 32 characters.
- Registration: `POST /api/auth/register` with `{ "name", "email", "password" }`.
- Login: `POST /api/auth/login` with `{ "email", "password" }`.
- Current session: `GET /api/auth/me`; logout: `POST /api/auth/logout`.
- Sessions use an HttpOnly cookie. The client Axios instance is configured to send credentials.
- In production, set `CLIENT_URL` to the exact deployed frontend origin and use HTTPS.

The frontend proxies `/api` requests to the backend during development.

## Workspace
- `client/`: React + Vite application.
- `server/`: Express API, MongoDB models, auth and media services.
- `PROJECT_STATUS.md`: implementation checklist and current project state.

## Product principles
- Never report simulated work as completed processing.
- Validate files and enforce upload/usage limits on the server.
- Keep provider credentials and secrets in environment variables.
- Use asynchronous jobs for long-running media and AI operations.
