# Skill-Swap

Skill-Swap is a full-stack skill exchange community. Members list what they can teach and what they want to learn, discover compatible people, arrange swaps, chat after acceptance, and review one another after completion. No money changes hands.

## Features

- JWT authentication with bcrypt password hashing and protected routes
- Member directory with text/skill filtering and pagination
- Reciprocal skill match suggestions
- Swap requests with pending, accepted, rejected, and completed states
- Real-time chat with JWT-authenticated Socket.IO rooms
- Reviews limited to completed swaps, once per reviewer per swap, with automatic rating summaries
- Responsive React interface, loading and empty states, validation, and toast feedback
- Helmet, CORS allow-list, API rate limiting, request validation, and centralized error responses

## Tech stack

React 18, Vite, React Router 6, Axios, Tailwind CSS, Context API, react-hot-toast, Socket.IO client; Node.js, Express, Socket.IO, MongoDB, Mongoose, JWT, bcryptjs, express-validator, Helmet, CORS, express-rate-limit, dotenv.

## Requirements

- Node.js 20 or newer and npm
- MongoDB local instance or MongoDB Atlas database

## Setup

From this directory, install all packages:

```sh
npm run install:all
```

Copy `server/.env.example` to `server/.env` and `client/.env.example` to `client/.env`. Set a long random `JWT_SECRET` and a working MongoDB URI. Start both applications:

```sh
npm run dev
```

Open the Vite URL shown in the terminal (normally http://localhost:5173). The API defaults to http://localhost:5000 and exposes `/api/health`.

Seed the database with ten sample members, several swaps, and reviews:

```sh
npm run seed
```

All seeded users use password `SkillSwap123!`. Seed clears existing User, SwapRequest, and Review collections before inserting sample data; it does not clear messages.

Build the frontend for deployment:

```sh
npm run build
```

You can run each package independently with `npm install` in `server` or `client`, then `npm run dev` in either package. Production API: `npm start --prefix server`.

## Environment variables

### backend (`backend/.env`)

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | Express/Socket.IO port; defaults to `5000` |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Long, private signing secret for seven-day access tokens |
| `CLIENT_URL` | Yes in production | Allowed frontend origin(s), comma-separated |
| `NODE_ENV` | No | Set to `production` for deployment |

### frontend (`frontend/.env`)

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_URL` | No | API base including `/api`; defaults to `http://localhost:5000/api` |
| `VITE_SOCKET_URL` | No | Socket.IO server origin; defaults to `http://localhost:5000` |

Never commit `.env` files or expose server secrets in `VITE_*` variables.

## API documentation

JSON API base: `/api`. Protected requests use `Authorization: Bearer <token>`. Successful auth responses include `{ token, user }`; password hashes are never included. Validation and application errors return `{ message }` and an appropriate HTTP status.

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| POST | `/auth/register` | No | Create account (`name`, `email`, `password`) |
| POST | `/auth/login` | No | Authenticate (`email`, `password`) |
| GET | `/auth/me` | Yes | Current profile |
| GET | `/users?q=&skill=&page=&limit=` | Optional | Search directory; paginated |
| GET | `/users/matches` | Yes | Reciprocal skill matches |
| GET | `/users/:id` | No | Public member profile |
| PUT | `/users/profile` | Yes | Update name, bio, avatar, location, skills |
| POST | `/swaps` | Yes | Request a swap (`receiver`, `skillOffered`, `skillRequested`, optional `message`) |
| GET | `/swaps` | Yes | Sent and received swaps |
| PUT | `/swaps/:id/status` | Yes | Set `{ "action": "accept" \| "reject" \| "complete" }` |
| GET | `/messages/:swapId` | Yes | Read chat for an accepted swap participant |
| POST | `/messages/:swapId` | Yes | Send `{ "text": "..." }` to accepted swap chat |
| POST | `/reviews` | Yes | Review `{ "swapRequest", "rating": 1..5, "comment" }` after completion |
| GET | `/reviews/user/:userId` | No | List member reviews |

Socket.IO uses the same server URL. Authenticate the handshake with `auth: { token }`. Emit `joinRoom` with the swap request ID to join an accepted swap room. Emit `sendMessage` is not needed for persistence; send through `POST /api/messages/:swapId`, which persists and broadcasts `receiveMessage` with the saved message. This keeps authorization and message storage in the same server path.

## Deployment

### MongoDB Atlas

1. Create an Atlas project, cluster, database user, and database.
2. Add the Render service's outbound IPs to Atlas Network Access (or use the narrowest network rule supported by your deployment).
3. Copy the SRV connection string into Render as `MONGODB_URI`, including the database name and encoded credentials.

### Backend on Render

1. Create a **Web Service** from the repository, set its root directory to `skill-swap/server` (or the repository root if this folder is the repository root).
2. Build command: `npm install`; start command: `npm start`.
3. Add `MONGODB_URI`, a random `JWT_SECRET`, `CLIENT_URL` set to the deployed Vercel origin, and `NODE_ENV=production`. Render supplies `PORT`.
4. Deploy and confirm `https://<service>.onrender.com/api/health` returns `{ "status": "ok" }`.

### Frontend on Vercel

1. Import the repository into Vercel and set the project root to `skill-swap/client` (or the repository root if appropriate).
2. Build command: `npm run build`; output directory: `dist`.
3. Add `VITE_API_URL=https://<service>.onrender.com/api` and `VITE_SOCKET_URL=https://<service>.onrender.com` before building.
4. Add a Vite SPA rewrite if your Vercel project does not apply the standard SPA fallback, then deploy.
5. Set the deployed Vercel origin in Render's `CLIENT_URL`, redeploy the server, and verify login, swap creation, and Socket.IO chat over HTTPS.

## Project layout

See the source tree under `client/` and `server/`. Client and server package manifests are independently installable; the root manifest coordinates local development.
