# Online Shopping (E-Commerce) Platform

A full-stack e-commerce project built as a portfolio piece. It covers the typical flow end-to-end: browse products, search/filter, add to cart, checkout with Stripe (test mode), and view order history. It also includes an admin side for managing products, orders, and users.

---

## Features

### Customer
- Browse products + product detail pages
- Search, filters, pagination
- Shopping cart (persists in localStorage)
- Checkout with Stripe (test mode)
- Order history + order status tracking

### Admin
- Product CRUD
- Order list + status updates
- User list + role management

---

## Tech Stack

- **Frontend:** React (Vite) + Tailwind CSS
- **Backend:** Node.js + Express (TypeScript)
- **Database:** PostgreSQL + Prisma ORM
- **Auth:** JWT (stored in http-only cookies)
- **Payments:** Stripe (test mode)
- **Optional:** Docker (client + server)

---

## System Design (High Level)

This repo is split into two main parts:

1. **Frontend (client)**  
   A React single-page app (Vite + Tailwind). It calls the REST API, manages auth/cart state using context providers, and persists the cart in `localStorage`.

2. **Backend (server)**  
   A Node/Express API written in TypeScript. Prisma handles database access (PostgreSQL). The server validates inputs and protects routes with authentication + role checks.

### Checkout Flow
1. Client sends cart + shipping info to the server
2. Server calculates totals, creates an order, and creates a Stripe Payment Intent
3. Client confirms payment using Stripe Elements
4. Client calls the server to confirm, and the order becomes `PAID`

---

## API Overview

Base path: `/api`

### Auth
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `GET  /auth/profile`
- `POST /auth/logout`

### Products
- `GET /products` (supports search, filters, pagination)
- `GET /products/:id`

### Orders
- `POST /orders` (create order + create Stripe payment intent)
- `POST /orders/confirm` (confirm payment and mark order paid)
- `GET  /orders` (list orders for logged-in user)
- `GET  /orders/:id` (get single order for logged-in user)

### Admin
- `/admin/products` (CRUD)
- `/admin/orders` (list/update status)
- `/admin/users` (list/update roles)

---

## Database Schema (Prisma / PostgreSQL)

Defined in `server/prisma/schema.prisma`.

Main tables and relations:
- **Users**: authentication + role (`USER` / `ADMIN`)
- **Categories**: product grouping
- **Products**: belongs to a category
- **Orders**: belongs to a user, has a status (`PENDING`, `PAID`, `SHIPPED`, `DELIVERED`, `CANCELLED`)
- **OrderItems**: belongs to an order; stores quantity and a snapshot of price at purchase time
- **Payments**: one-to-one with Orders; stores Stripe payment intent info

---

## Future Improvements
- Full-text search (PostgreSQL tsvector)
- More filters + sorting (price, rating, popularity)
- Image upload + storage (S3 or similar)
- Rate limiting (e.g., express-rate-limit)
- CI pipeline (lint/test on PR)
- Better logging + monitoring
- OAuth login (Google/GitHub)
