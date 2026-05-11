# Society HomeChef

Society HomeChef is a working MVP for hyperlocal home-chef ordering inside gated societies. It supports three roles:

- `HomeChef`: publishes dishes with local image upload and heuristic nutrition scoring
- `Resident`: browses same-society dishes, filters the feed, and places orders
- `Rider`: toggles availability and progresses assigned jobs through delivery

## Tech Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Database: PostgreSQL
- ORM: Prisma
- Auth: JWT + bcryptjs
- Styling: plain CSS
- Uploads: local filesystem uploads in `server/uploads`
- AI nutrition estimation: rules-based heuristic engine

## Project Structure

```text
.
|-- client/
|-- server/
|-- ARCHITECTURE.md
|-- AI_INTEGRATION.md
|-- README.md
|-- docker-compose.yml
`-- package.json
```

## Prerequisites

- Node.js 20+
- npm 10+
- PostgreSQL 16+ locally, or Docker Desktop if you want to use `docker-compose.yml`

## Environment Variables

Copy these files before running:

```powershell
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

`server/.env`

```env
PORT=4000
CLIENT_URL=http://localhost:5173
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/society_homechef?schema=public
JWT_SECRET=replace-with-a-long-random-string
UPLOAD_DIR=uploads
```

`client/.env`

```env
VITE_API_URL=http://localhost:4000
```

## Setup

1. Install dependencies:

   ```powershell
   npm install
   ```

2. Start PostgreSQL.

   Local PostgreSQL:

   - Create a database named `society_homechef`
   - Update `DATABASE_URL` if your credentials differ

   Or with Docker:

   ```powershell
   docker compose up -d postgres
   ```

3. Run Prisma migration:

   ```powershell
   npm run migrate
   ```

4. Seed demo data:

   ```powershell
   npm run seed
   ```

5. Start the full stack:

   ```powershell
   npm run dev
   ```

6. Open the app:

   - Client: [http://localhost:5173](http://localhost:5173)
   - Server health: [http://localhost:4000/api/health](http://localhost:4000/api/health)

## Key Commands

```powershell
npm install
npm run migrate
npm run seed
npm run dev
npm run build
```

## Demo Credentials

All seeded users use password: `password123`

### Palm Heights

- Chef: `chef1@societyhomechef.demo`
- Resident: `resident1@societyhomechef.demo`
- Rider: `rider1@societyhomechef.demo`
- Rider: `rider2@societyhomechef.demo`

### Lake View Residency

- Chef: `chef2@societyhomechef.demo`
- Resident: `resident2@societyhomechef.demo`
- Rider: `rider3@societyhomechef.demo`

## Seed Data Included

- 2 societies
- 2 chefs
- 2 residents
- 3 riders
- 6 dishes
- 2 sample orders

## Core Flow Walkthrough

### Chef

1. Login as a chef
2. Publish a dish with image, quantity, veg flag, and optional hint tags
3. The backend auto-generates calories, health score, and tags
4. View your active listings and mark any listing sold out

### Resident

1. Login as a resident
2. Browse the feed filtered to the resident's society only
3. Apply `Veg`, `High Protein`, and `Low Calorie` filters
4. Place an order from a dish card
5. Check `/resident/orders` to track assignment and delivery status

### Rider

1. Login as a rider
2. Toggle availability on
3. View auto-assigned jobs
4. Move orders through `Assigned -> Accepted -> Picked Up -> Delivered`

## Rider Matching Logic

When a resident places an order, the backend:

1. Verifies the dish is active and in the same society
2. Finds riders in the same society with `isAvailable = true`
3. Excludes riders already holding active delivery jobs
4. Computes rider-to-chef distance with the Haversine formula
5. Assigns the nearest rider within 2 km
6. Marks the order `UNASSIGNED` if nobody qualifies
7. Decrements dish quantity and auto-marks it `SOLD_OUT` at zero

## Assumptions

- Residents order one unit per checkout in this MVP
- Rider matching is based on rider distance to the chef pickup point
- Society membership is chosen from pre-created societies rather than free-text creation
- Nutrition scoring is explainable and heuristic, not nutritionally precise

## Limitations

- No payments, notifications, or real maps/GPS
- No order reassignment workflow for unassigned jobs
- Uploads are stored locally and are not production-hardened
- Inventory updates are transactional but not optimized for high concurrency
