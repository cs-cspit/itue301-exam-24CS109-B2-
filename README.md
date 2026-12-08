# SwiftParcel Courier Booking & Tracking System

**ITUE301 AWDF Practical Examination — Set A**  
Full-stack MERN courier booking, parcel tracking, caching, and event-driven notification system.

## Project Structure

- `/backend` — Express.js REST API, Mongoose models (`Customer`, `Hub`, `Parcel`), JWT auth, `node-cache`, and custom `EventEmitter` background notifications
- `/frontend` — React (Vite) SPA with React Router, `AuthContext`, `ParcelCard`, and lazy-loaded `AgentPanel`
- `.env.example` — Environment variable template (never commit `.env`)

---

## MongoDB Setup & Seeding

1. Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017` (or configure an Atlas URI).
2. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI`, `JWT_SECRET`, and `PORT`.
3. Seed the initial 3 hubs (including 1 non-operational hub):
   ```bash
   cd backend
   npm install
   npm run seed
   ```
4. To create an `agent` user for agent endpoints (`/agent`, `PATCH /api/v1/hubs/:id`, `PATCH /api/v1/parcels/:id/status`), register normally via `/api/v1/auth/register` and promote the user in `mongosh`:
   ```js
   use swiftparcel
   db.Customer.updateOne({ email: "agent@example.com" }, { $set: { role: "agent" } })
   ```

---

## Run Instructions

### Backend
```bash
cd backend
npm install
npm start        # runs: node server.js (listening on PORT, default 5000)
```

### Frontend
Copy `frontend/.env.example` to `frontend/.env` (`VITE_API_URL=http://localhost:5000/api/v1`), then:
```bash
cd frontend
npm install
npm run dev      # development server
npm run build    # production bundle in frontend/dist
npm run preview  # preview production build
```

---

## Richardson Maturity Model (Task 3)

**Level Reached: Level 2 (Resources + HTTP Verbs + HTTP Status Codes)**  
The API exposes distinct resource URIs (`/api/v1/auth/*`, `/api/v1/hubs`, `/api/v1/parcels/*`) and applies semantic HTTP methods (`GET`, `POST`, `PATCH`) alongside accurate status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because JSON responses do not embed HATEOAS hypermedia control links.

---

## Bundle-Size Comparison (Task 2 — Lazy Loading)

Measured via `npm run build` (`vite build`) before and after switching `AgentPanel` to `React.lazy(() => import('./pages/AgentPanel'))` with `<Suspense>`:

| Build Configuration | Main JS Bundle (`index-*.js`) | Gzip Size | Separate Lazy Chunk |
|---|---|---|---|
| Before `React.lazy` (Eager) | `275.76 kB` (`index-DX-gcElC.js`) | `87.18 kB` | None (all pages bundled in main chunk) |
| After `React.lazy` + `Suspense` | `275.61 kB` (`index-BdhG3FT8.js`) | `87.41 kB` | `AgentPanel-BVLBSSEz.js` — `1.47 kB` (`0.74 kB` gzip) |

---

## Cache Timing Evidence (Task 5 — `GET /api/v1/hubs`)

Measured across 3 cache invalidation (`PATCH /api/v1/hubs/:id`) cycles:

| Run | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
|---|---|---|
| Run 1 | `2.16` | `1.80` |
| Run 2 | `2.35` | `1.11` |
| Run 3 | `2.17` | `1.18` |
| **Average** | **`2.23 ms`** | **`1.36 ms`** |

Serving `GET /api/v1/hubs` from `node-cache` reduces average latency by ~39% (`2.23 ms` down to `1.36 ms`) even on localhost because it eliminates MongoDB query execution, network round-trips, and document hydration on every read.

---

## Scaling Analysis (Task 5)

If SwiftParcel scales to 3 backend instances behind a load balancer, both `node-cache` and the in-process `EventEmitter` break because each instance maintains isolated process memory: invalidating `hubs:all` on Instance A leaves stale hub data cached on Instances B and C, and pending `EventEmitter` notifications are lost if an instance restarts or crashes. To keep the API layer truly stateless, replace `node-cache` with a shared external **Redis** cache so every instance reads and invalidates a single source of truth, and replace the in-process `EventEmitter` with a durable message broker/queue (**BullMQ on Redis** or **RabbitMQ**) consumed by dedicated background worker processes.
