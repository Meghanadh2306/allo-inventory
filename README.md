# Allo Inventory Reservation System

## Overview

This project implements a multi-warehouse inventory reservation system using Next.js, Prisma, and PostgreSQL.

Customers can temporarily reserve stock during checkout to prevent overselling while payment is being completed.

---

## Features

- Multi-warehouse inventory tracking
- Temporary stock reservation system
- Reservation confirmation
- Reservation cancellation
- Reservation expiry cleanup
- Concurrency-safe reservation handling
- Live inventory updates
- Checkout countdown timer
- Responsive frontend UI

---

## Tech Stack

- Next.js App Router
- TypeScript
- Prisma ORM
- PostgreSQL (Neon)
- Tailwind CSS

---

## API Endpoints

### Products

GET /api/products

Returns products with warehouse inventory information.

---

### Create Reservation

POST /api/reservations

Creates a temporary reservation for inventory stock.

Returns:
- 200 on success
- 409 if insufficient stock

---

### Confirm Reservation

POST /api/reservations/:id/confirm

Confirms reservation after successful payment.

Returns:
- 200 on success
- 410 if reservation expired

---

### Release Reservation

POST /api/reservations/:id/release

Releases reserved inventory when user cancels or payment fails.

---

### Cleanup Expired Reservations

GET /api/cron/release-expired

Automatically releases expired reservations.

---

## Database Models

### Product
Stores product information.

### Warehouse
Stores warehouse information.

### Inventory
Tracks stock per product per warehouse.

### Reservation
Tracks temporary inventory reservations.

---

## Concurrency Handling

Reservation creation uses Prisma transactions with atomic conditional inventory updates.

This prevents overselling when multiple users attempt to reserve the last available inventory simultaneously.

---

## Expiry Mechanism

Expired reservations are cleaned using a cron-style cleanup endpoint.

The cleanup process:
1. Finds expired pending reservations
2. Releases reserved inventory
3. Marks reservations as RELEASED

This ensures inventory becomes available again automatically.

---

## Local Setup

Install dependencies:

```bash
npm install
```

Generate Prisma client:

```bash
npx prisma generate
```

Run migrations:

```bash
npx prisma migrate dev
```

Seed database:

```bash
npx prisma db seed
```

Start development server:

```bash
npm run dev
```

---

## Environment Variables

Create a `.env` file:

```env
DATABASE_URL=your_neon_database_url
```

---

## Future Improvements

- Redis distributed locking
- Idempotency keys
- WebSocket live inventory sync
- Background workers
- Admin dashboard

---

## Deployment

Frontend deployed using Vercel.

Database hosted on Neon PostgreSQL.