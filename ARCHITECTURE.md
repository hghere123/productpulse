# Architecture

## System Design

Society HomeChef uses a simple two-app structure:

- `client/`: React + Vite frontend for role-based dashboards
- `server/`: Express API with Prisma and PostgreSQL persistence

The frontend talks only to the REST API. The backend owns authentication, role checks, nutrition estimation, dish inventory, and rider assignment.

## Why React + Express + PostgreSQL + Prisma

- React + Vite keeps frontend setup light and fast for an MVP
- Express is enough for clear REST endpoints and middleware-based auth
- PostgreSQL handles relational data and simple geospatial-style matching well enough for this stage
- Prisma gives readable relations, migrations, seed support, and safer data access than hand-written SQL alone

## Role Interactions

### Chef

- Signs up or logs in
- Creates dishes
- Reads own listings
- Marks dishes sold out

### Resident

- Signs up or logs in
- Reads same-society feed
- Filters dishes
- Places orders
- Tracks personal orders

### Rider

- Signs up or logs in
- Toggles availability
- Receives assignments automatically during order creation
- Updates delivery status

## Request Flow

1. Client sends request with JWT bearer token
2. `requireAuth` middleware validates token and loads user
3. `requireRole` enforces role-level access
4. Route handler validates input with Zod
5. Prisma reads or writes PostgreSQL records
6. API returns normalized JSON for the dashboard

## Database Schema Explanation

### Society

- Top-level grouping for gated communities
- Owns users, dishes, and orders

### User

- Stores all roles in one table using the `Role` enum
- Includes simulated coordinates and rider availability
- Relates to dishes as chef, orders as resident, and orders as rider

### Dish

- Belongs to a chef and society
- Stores derived nutrition fields and tags
- Tracks remaining quantity and `ACTIVE` vs `SOLD_OUT`

### Order

- Stores dish, chef, resident, rider, and society relationships
- Tracks delivery lifecycle with `OrderStatus`
- Includes timestamps for pickup and delivery completion

## Rider Matching Logic

The matching logic lives in `server/src/services/orderService.js`.

Process:

1. Load the resident and dish inside a transaction
2. Reject cross-society orders
3. Load riders in the same society who are:
   - marked available
   - not already handling an active order
4. Compute Haversine distance between rider and chef coordinates
5. Pick the nearest rider within 2 km
6. Create the order as:
   - `ASSIGNED` if a rider is found
   - `UNASSIGNED` if none qualify
7. Decrement dish quantity
8. Mark the dish `SOLD_OUT` when quantity reaches zero

## File Upload Design

- Multer stores files in `server/uploads`
- API serves them via `/uploads/...`
- Seeded dishes use local SVG placeholders for easy manual testing

## Security and Validation

- Passwords are hashed with bcryptjs
- JWT stores `userId` and `role`
- Role-protected routes prevent cross-dashboard access
- Zod validates signup, login, dish creation, filters, orders, and rider availability updates

## Scaling Concerns

This MVP is intentionally local-first and simple. If the product grew, likely pressure points would be:

- concurrent order placement on the same dish
- more advanced rider dispatch and reassignment
- image storage moving from local disk to object storage
- notifications, payments, and audit logs
- caching the resident feed

## Trade-offs

- One shared `User` table keeps auth simple but mixes role-specific behavior in one model
- Integer rupee pricing is simpler than decimal currency handling for the MVP
- Haversine matching is explainable but only approximate
- Local uploads make demoing easy but are not resilient in production
- A rules-based nutrition engine is less flexible than ML, but much easier to reason about and demo in interviews
