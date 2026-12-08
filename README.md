# SwiftParcel Courier Booking & Tracking System

ITUE301 AWDF Practical Examination — Set A (Kashyap Nasit, 24CS109).

## Folder Structure
- `/backend` — Express REST API, Mongoose models (`Customer`, `Hub`, `Parcel`), JWT auth, `node-cache`, EventEmitter notifications
- `/frontend` — React (Vite) frontend with React Router, `AuthContext`, `ParcelCard`, and lazy-loaded `AgentPanel`

## MongoDB Setup
1. Start MongoDB on `mongodb://127.0.0.1:27017` (or set an Atlas connection string).
2. Create `backend/.env` using `backend/.env.example` (`MONGO_URI`, `JWT_SECRET`, `PORT`).
3. Seed the 3 hubs (including 1 closed hub):
   ```bash
   cd backend
   npm install
   npm run seed
   ```
4. Default test accounts (or register via `POST /api/v1/auth/register` and promote agent in `mongosh`):
   - Customer: `kashyap@swiftparcel.in` / `Kashyap@123`
   - Agent (`/agent` panel): `agent@swiftparcel.in` / `Agent@123`
   ```js
   use swiftparcel
   db.Customer.updateOne({ email: "agent@swiftparcel.in" }, { $set: { role: "agent" } })
   ```

## How to Run

### Backend
```bash
cd backend
npm install
npm start       # runs node server.js on PORT (5000)
```

### Frontend
Create `frontend/.env` from `frontend/.env.example` (`VITE_API_URL=http://localhost:5000/api/v1`):
```bash
cd frontend
npm install
npm run dev
npm run build
```

## Richardson Maturity Model (Task 3)
**Level 2 (Resources + HTTP Verbs + Status Codes)**  
The backend exposes resource URIs (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) and uses proper HTTP methods (`GET`, `POST`, `PATCH`) with status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without HATEOAS links (Level 3).

## Bundle-Size Comparison (Task 2)
Measured from `npm run build` before and after loading `AgentPanel` with `React.lazy` + `Suspense`:

| Build | Main JS Bundle | Gzip Size | Lazy Chunk |
|---|---|---|---|
| Before `React.lazy` | `index-DX-gcElC.js` (`275.76 kB`) | `87.18 kB` | None |
| After `React.lazy` | `index-DDVuXqhS.js` (`280.11 kB`) | `88.50 kB` | `AgentPanel-C6S_TFgr.js` (`1.47 kB` / `0.73 kB` gzip) |

## Cache Timing Table (Task 5)
Measured for `GET /api/v1/hubs` across 3 `PATCH /api/v1/hubs/:id` invalidation cycles:

| Run | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
|---|---|---|
| 1 | `2.16` | `1.80` |
| 2 | `2.35` | `1.11` |
| 3 | `2.17` | `1.18` |
| **Average** | **`2.23 ms`** | **`1.36 ms`** |

Serving `GET /api/v1/hubs` from `node-cache` cuts average response time by ~39% (`2.23 ms` to `1.36 ms`) on localhost because it skips MongoDB querying and document hydration.

## Scaling Analysis (Task 5)
With 3 backend instances behind a load balancer, `node-cache` and the in-process `EventEmitter` fail because each instance has its own isolated memory—invalidating `hubs:all` on one instance leaves stale hub data in the other two, and an instance restart drops queued events. To keep the API instances stateless, replace `node-cache` with a shared **Redis** cache and replace the in-process `EventEmitter` with a durable message queue (**BullMQ** or **RabbitMQ**) consumed by separate worker processes.
