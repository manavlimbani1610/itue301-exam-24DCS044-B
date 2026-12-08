# SwiftParcel — Courier Booking & Tracking System

**Course:** ITUE301 · Open-Book Practical Examination (Set A)  
**Stack:** React (Vite) · Express.js · MongoDB + Mongoose

SwiftParcel is a full-stack courier booking, tracking, and hub management platform where customers book and cancel parcels, delivery agents manage parcel status progressions and hub availability, and frequently read hub data is cached in memory while booking notifications run asynchronously.

---

## Project Structure

```text
├── backend/
│   ├── events/parcelEvents.js
│   ├── listeners/notificationListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateParcel.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── seed/seedHubs.js
│   ├── utils/
│   │   ├── cache.js
│   │   └── chargeCalculator.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── frontend/
    ├── src/
    │   ├── api/client.js
    │   ├── components/
    │   │   ├── NavBar.jsx
    │   │   ├── ParcelCard.jsx
    │   │   └── ProtectedRoute.jsx
    │   ├── context/AuthContext.jsx
    │   ├── pages/
    │   │   ├── AgentPanel.jsx
    │   │   ├── BookParcelPage.jsx
    │   │   ├── LoginPage.jsx
    │   │   └── MyParcelsPage.jsx
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── .env.example
    └── package.json
```

---

## MongoDB Setup Steps

1. Start a local MongoDB instance on `mongodb://127.0.0.1:27017` (or configure a MongoDB Atlas connection string).
2. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI`, `JWT_SECRET`, and `PORT`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
   JWT_SECRET=replace_with_a_strong_secret_key
   ```
3. Seed the `Hub` collection (4 hubs, including 1 with `isOperational: false`) and a test agent account (`agent@swiftparcel.in` / `agent123`):
   ```bash
   cd backend
   npm install
   npm run seed
   ```

---

## Run Instructions

### Backend
```bash
cd backend
npm install
npm start
# Or directly:
node server.js
```
The Express server listens on `http://localhost:5000` by default.

### Frontend
1. Copy `frontend/.env.example` to `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:5000
   ```
2. Install dependencies and start the Vite dev server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. Build for production:
   ```bash
   npm run build
   ```

---

## Task 2: Lazy Loading Bundle Size Measurement

Measured using `npm run build` (`vite build`) before and after wrapping `AgentPanel` with `React.lazy` and `Suspense`:

| Build Configuration | Main JS Bundle (`index-*.js`) | Lazy Chunk (`AgentPanel-*.js`) |
| --- | --- | --- |
| Before `React.lazy` (static import) | 175.92 kB (gzip: 57.00 kB) | — (bundled inside main JS) |
| After `React.lazy` + `Suspense` | 176.55 kB (gzip: 57.40 kB) | 0.67 kB (gzip: 0.43 kB) |

`AgentPanel` is split into its own chunk (`dist/assets/AgentPanel-CroqasPg.js`) and downloaded only when an authenticated `agent` opens `/agent`.

---

## Task 3: Richardson Maturity Model Level

The SwiftParcel REST API reaches **Level 2** of the Richardson Maturity Model.  
It exposes distinct resource URIs (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) and uses appropriate HTTP verbs (`GET`, `POST`, `PATCH`) with standard semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without implementing Level 3 HATEOAS hypermedia links.

---

## Task 5: Cache Response-Time Measurement (`GET /api/v1/hubs`)

Measured against local MongoDB with `node-cache` (60-second TTL, key `hubs:all`):

| Run | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| 1 | 3.73 ms | 1.87 ms |
| 2 | 2.76 ms | 0.89 ms |
| 3 | 2.51 ms | 1.08 ms |
| **Average** | **3.00 ms** | **1.28 ms** |

Serving `GET /api/v1/hubs` from `node-cache` cuts average response time by more than half (from 3.00 ms to 1.28 ms) by avoiding MongoDB query round-trips and BSON deserialization on repeated reads.

---

## Task 5: Scaling Analysis (3 Backend Instances Behind a Load Balancer)

Running 3 Express instances behind a load balancer breaks both `node-cache` and the in-process `EventEmitter` because each instance holds isolated local memory. A `PATCH /api/v1/hubs/:id` request on Instance A only deletes `hubs:all` in Instance A's memory, leaving Instances B and C serving stale hub data until their 60-second TTL expires; meanwhile, an in-process `EventEmitter` drops pending 2-second notification callbacks if that instance restarts and cannot share events across workers. To maintain **stateless service design** where any instance can serve any request identically, replace `node-cache` with a shared external **Redis** cache (single source of truth for invalidation) and replace the in-process `EventEmitter` with a durable message broker/queue such as **BullMQ (Redis)** or **RabbitMQ** handled by independent background workers.
