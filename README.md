# Room Booking System

Full-stack room booking application with an Express + TypeScript + MongoDB backend and a React + Vite + TypeScript frontend.

It includes 3 predefined rooms (**Blue Room**, **Red Room**, and **Yellow Room**), upcoming booking listing with filtering and pagination, and transactional double-booking prevention.

## Tech Stack

- **Backend:** Node.js, Express 5, TypeScript, Mongoose 9, Zod 4, dotenv
- **Frontend:** React 19, Vite, TypeScript, Material UI, Redux Toolkit, React Hook Form, Axios, Zod
- **Database:** MongoDB (Atlas or a local replica set — required for transactions)

## Project Structure

```text
room_booking_system/
├── backend/
│   ├── src/
│   │   ├── config/        # env validation and MongoDB connection
│   │   ├── controllers/   # rooms and bookings logic
│   │   ├── middlewares/   # centralized error handling
│   │   ├── models/        # Room and Booking Mongoose models
│   │   ├── routes/        # Express route definitions
│   │   ├── scripts/       # database seed script
│   │   ├── validations/   # Zod request/query schemas
│   │   ├── app.ts
│   │   └── server.ts
│   └── .env.example
└── frontend/
    └── src/
        ├── api/           # Axios client (uses VITE_API_URL)
        ├── components/    # RoomCards, BookingForm, BookingTable
        ├── dashboard/     # Main Dashboard page
        ├── store/         # Redux Toolkit slices
        └── validations/   # Form schemas
```

## Prerequisites

- **Node.js** (LTS recommended) and **npm**
- A **MongoDB** database that supports **transactions**:
  - **MongoDB Atlas** (recommended, easiest), **or**
  - A **local MongoDB replica set** (standalone MongoDB does **not** support booking transactions)

---

## Backend Setup

1. Install dependencies:
   ```powershell
   cd backend
   npm install
   ```

2. Create your `.env` file by copying `.env.example`:
   ```powershell
   Copy-Item .env.example .env
   ```

3. Set the required variables in `backend/.env`:
   | Variable | Required | Default | Description |
   | --- | --- | --- | --- |
   | `NODE_ENV` | No | `development` | `development`, `test`, or `production` |
   | `PORT` | No | `4000` | Port for the API server |
   | `MONGODB_URI` | **Yes** | — | MongoDB connection string (see options below) |

4. Start the backend in development mode:
   ```powershell
   npm run dev
   ```
   > `npm run dev` automatically runs `npm run seed` first to ensure the 3 predefined rooms exist, then starts the server at `http://localhost:4000`.

### Other Backend Scripts

| Command | Description |
| --- | --- |
| `npm run seed` | Inserts the 3 predefined rooms if they do not exist (safe to re-run) |
| `npm run dev` | Runs `seed`, then starts the dev server with watch mode (`tsx watch`) |
| `npm run build` | Compiles TypeScript into `dist/` |
| `npm start` | Starts the compiled server (`node dist/server.js`) — run `seed` separately on a fresh DB |
| `npm run typecheck` | Runs TypeScript type checking without emitting files |

---

## MongoDB Setup

Booking creation uses MongoDB transactions (`session.withTransaction`) to prevent double-booking, so your database must run as a **replica set** or on **MongoDB Atlas**. A plain standalone local MongoDB can seed rooms and serve `GET` routes, but booking creation (`POST /api/book-room`) will return `503`.

- **Local MongoDB:** Enable the `replication` section in your local MongoDB config (e.g., `replSetName: rs0` in `mongod.cfg`), restart the MongoDB service, and initialize the replica set once (`rs.initiate()`). You can then use:
  ```env
  MONGODB_URI=mongodb://localhost:27017/room_booking_system?replicaSet=rs0
  ```
- **MongoDB Atlas:** Create a cluster (free tier works), allow your IP under **Network Access**, create a DB user under **Database Access**, and use your Atlas connection string with `/room_booking_system` before `?`:
  ```env
  MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/room_booking_system?retryWrites=true&w=majority
  ```
  *(If your network blocks SRV lookups with `querySrv ECONNREFUSED`, use the standard `mongodb://` connection string from Atlas or switch your DNS to `8.8.8.8` / `1.1.1.1`.)*

---

## Frontend Setup

1. Open a new terminal and install dependencies:
   ```powershell
   cd frontend
   npm install
   ```

2. *(Optional)* To point the frontend at a custom backend URL, create `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:4000/api
   ```
   If omitted, it defaults to `http://localhost:4000/api`.

3. Start the Vite dev server:
   ```powershell
   npm run dev
   ```

### Other Frontend Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Vite development server |
| `npm run build` | Type-checks and builds for production into `dist/` |
| `npm run preview` | Previews the production build locally |

---

## API Endpoints

Base URL: `http://localhost:4000/api`

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/rooms` | Lists all rooms sorted by name |
| `GET` | `/bookings` | Lists upcoming bookings (`endTime > now`). Supports `?roomId=<id>&page=1&limit=10` (`limit` max `100`) |
| `POST` | `/book-room` | Books a room transactionally. JSON body: `{ roomId, userEmail, startTime, endTime }` (ISO-8601 datetimes, `startTime < endTime`) |

---

## Common Errors & Fixes

| Error | Cause | Fix |
| --- | --- | --- |
| `MongooseServerSelectionError: ... ReplicaSetNoPrimary` | `MONGODB_URI` has `?replicaSet=rs0`, but local `mongod` is standalone or uninitialized | Use Atlas, or start local `mongod` with `--replSet rs0` and run `rs.initiate()` |
| `503 Booking transactions require MongoDB Atlas or a replica set` | Connected to a standalone MongoDB server | Switch `MONGODB_URI` to MongoDB Atlas or a replica set |
| `querySrv ECONNREFUSED _mongodb._tcp...` | Network/DNS blocks SRV lookups for `mongodb+srv://` | Use Atlas's standard `mongodb://` URI or change DNS to `8.8.8.8` / `1.1.1.1` |
| `MongoParseError: Invalid scheme` | Bad URL prefix (e.g., duplicated `MONGODB_URI=MONGODB_URI=...`, extra spaces, or quotes) | Ensure the line is `MONGODB_URI=mongodb://...` or `MONGODB_URI=mongodb+srv://...` |
| `bad auth` / `Authentication failed` | Wrong Atlas username/password or unencoded special characters | Verify under **Atlas → Database Access** and URL-encode special characters in the password |
| Atlas connection timeout | IP address is not whitelisted | Add your current IP under **Atlas → Network Access** |

> **Security reminder:** Never commit your `.env` file or share database passwords publicly. Only `.env.example` should be committed to Git.
