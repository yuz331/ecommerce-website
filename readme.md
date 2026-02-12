# Online Shopping (E‑Commerce) Platform

## 1 System design explanation

### Goals
The objective is to build a **modern, scalable and user‑friendly e‑commerce website**.  Customers can browse products, search and filter them, manage a shopping cart, check out using Stripe, view their order history and track order status.  Administrators can manage products, users and orders.  The architecture emphasises **security**, **modularity** and **performance** so the project can serve as a realistic portfolio piece or the foundation of a production system.

### High‑level architecture

The application is split into two main parts:

1. **Frontend (client)** – A React single‑page application built with Vite and styled using Tailwind CSS.  It consumes a REST API, manages global state using context providers and persists the cart in localStorage.  It integrates Stripe’s JavaScript SDK for secure payment processing.  The UI is mobile‑first, accessible (ARIA attributes, keyboard navigation) and provides loading and empty states.

2. **Backend (server)** – A Node.js/Express API written in TypeScript.  Data access is handled by Prisma ORM connecting to a PostgreSQL database.  Security middleware includes Helmet for HTTP headers (which sets a content‑security‑policy, X‑Frame‑Options etc.)【317264551066354†L165-L190】 and express‑validator for input validation.  Authentication is stateless using JSON Web Tokens (JWTs) with short‑lived access tokens and refresh tokens.  Passwords are stored using bcrypt with 12 salt rounds (a recommended balance between security and performance【838635874571931†L47-L67】).  Stripe is used in test mode to create payment intents and confirm payments.

### Why these technologies?

- **React + Vite + Tailwind CSS** – React remains the dominant framework for rich web apps.  Vite provides fast builds and HMR.  Tailwind CSS offers utility classes for rapid styling and consistent responsive design.
- **Node.js + Express + Prisma + PostgreSQL** – Node/Express provide a familiar server platform with a large ecosystem.  Prisma offers type‑safe ORM access and automatically parameterises queries, reducing SQL injection risk (modern ORMs combined with input validation and parameterisation are key defences【980663577590523†L1124-L1144】).  PostgreSQL is chosen for reliability and relational support; the schema uses foreign keys to enforce data integrity.
- **JWT for auth** – JSON Web Tokens enable stateless sessions.  Tokens are short‑lived and have expiration claims; forgetting to set expirations can lead to “forever tokens,” so tokens are issued with a 15‑minute access lifetime and 7‑day refresh lifetime【960374432863727†L372-L385】.
- **Bcrypt for password hashing** – Bcrypt is an adaptive hash designed for password storage.  Using at least 12 salt rounds provides a strong defence against brute‑force attacks【838635874571931†L47-L67】.
- **Helmet and TLS** – Helmet sets numerous HTTP headers (Content‑Security‑Policy, Strict‑Transport‑Security, X‑Content‑Type‑Options and more【317264551066354†L165-L190】).  TLS should be configured in the deployment to encrypt traffic【317264551066354†L111-L117】.
- **Stripe** – A widely‑used payment processor with an excellent test mode.  Payment intent IDs are stored in the database with order records.
- **Docker + cloud hosting** – Dockerfiles are provided for both client and server.  The containers can be deployed to platforms like AWS ECS, Railway or Vercel.

### API layer
The server exposes RESTful endpoints under `/api`:

- **Auth**: `/api/auth/register`, `/api/auth/login`, `/api/auth/refresh`, `/api/auth/profile`, `/api/auth/logout`.
- **Products**: `/api/products` supports search, filters and pagination; `/api/products/:id` returns details.
- **Orders**: `/api/orders` (create order and payment intent), `/api/orders/confirm` (confirm payment), `/api/orders` (list user orders), `/api/orders/:id` (retrieve user order).
- **Admin**: `/api/admin/products` CRUD operations, `/api/admin/orders` list/update, `/api/admin/users` list/update roles.

Authentication is performed via JWTs stored in http‑only cookies.  A custom `authenticateToken` middleware verifies the token, attaches the user to `req.user` and denies access if invalid.  An `authorize` middleware enforces role‑based access control for admin routes.

### Frontend behaviour

The React application uses React Router for client‑side routing.  Context providers maintain authentication state (`AuthContext`) and cart state (`CartContext`).  Components such as `Navbar`, `ProductCard`, `Loader` and various pages are composed to build the UI.  The cart persists across sessions using localStorage.  Search input uses a debounced value to minimise unnecessary API requests.

Stripe integration happens on the checkout page.  When a user places an order, the client sends the cart items and address to the backend, which calculates the total, creates a payment intent via Stripe and returns a client secret.  The frontend renders Stripe’s payment element and calls `stripe.confirmPayment`.  After success the client calls the `/api/orders/confirm` endpoint to mark the order as paid.

### Error handling and logging
All route handlers wrap logic in `try…catch` blocks and delegate to a central error‑handler middleware to return JSON error responses.  `morgan` logs requests in development.  Sensitive operations (e.g., payment confirmation, admin updates) are protected by role checks.  Input validation uses `express-validator`; invalid data returns `400` with error details.

## 2 Database schema

The database schema is defined in `prisma/schema.prisma` and rendered as an entity‑relationship (ER) diagram below.  Tables and relations:

| Table | Fields | Notes |
|------|-------|------|
| **Users** | `id` (PK), `email` (unique), `password`, `name`, `role` (enum `USER`/`ADMIN`), timestamps | Stores credentials.  Passwords are hashed with bcrypt【838635874571931†L47-L67】 and never stored in plain text. |
| **Categories** | `id`, `name`, timestamps | Groups products (e.g., electronics, clothing). |
| **Products** | `id`, `name`, `description`, `price`, `imageUrl`, `brand`, `rating`, `categoryId` → Categories.id, timestamps | The price is stored as a floating‑point number.  A product belongs to exactly one category. |
| **Orders** | `id`, `userId` → Users.id, `status` (enum: `PENDING`, `PAID`, `SHIPPED`, `DELIVERED`, `CANCELLED`), `total`, `address`, timestamps | Represents a customer order.  When created the status is `PENDING`; after payment confirmation it becomes `PAID`. |
| **OrderItems** | `id`, `orderId` → Orders.id, `productId` → Products.id, `quantity`, `price` | Contains a snapshot of product price at time of purchase. |
| **Payments** | `id`, `orderId` (unique) → Orders.id, `stripeId`, `amount`, `currency`, `createdAt` | Stores Stripe payment intent IDs to reconcile payments. |

The schema is intentionally normalised: orders and items are separate tables; payments have a one‑to‑one relation with orders.

## 3 Frontend code

The frontend lives in the `client` folder.  Important parts include:

- **App.tsx** – Defines the routing structure, wraps protected routes with `PrivateRoute` and includes navigation.
- **contexts/AuthContext.tsx** – Manages the logged‑in user state.  It automatically fetches the profile on load and exposes `login`, `register`, `logout` and `refresh` methods.  Tokens are stored in secure cookies via the backend.  Short‑lived access tokens with refresh tokens reduce the impact of stolen tokens【960374432863727†L372-L385】.
- **contexts/CartContext.tsx** – Holds cart items in state and persists them to localStorage.  Provides functions to add, update and remove items and compute the total.
- **pages/Home.tsx** – Fetches products from the API with optional search, category and price filters.  Uses a debounced search term to reduce queries.
- **pages/CheckoutPage.tsx** – Collects shipping address and creates an order.  When the backend returns a Stripe client secret, it renders the payment element and submits the payment.  On success, it clears the cart and redirects to the order history.
- **pages/admin/** – Admin interface for managing products, orders and users.  It uses the admin API endpoints and allows updating order status and user roles.

All pages handle loading and empty states gracefully.  Tailwind CSS ensures responsive layouts across mobile and desktop.  Accessibility was considered by including semantic HTML and keyboard‑friendly controls.  Users receive clear error messages when operations fail.

## 4 Backend code

The backend resides in the `server` folder.  Key files:

- **src/index.ts** – Configures Express, loads environment variables, applies middleware (Helmet, CORS, morgan, JSON parser, cookie parser) and mounts route modules.  Helmet sets security‑related HTTP headers【317264551066354†L165-L190】, and CORS restricts origins via an environment variable.
- **src/db.ts** – Instantiates a single Prisma client instance using the recommended singleton pattern to avoid too many database connections.
- **src/middleware/auth.ts** – Contains `authenticateToken` which verifies JWTs and attaches the user to the request; and `authorize` which enforces role‑based access (e.g., `authorize(UserRole.ADMIN)`).
- **src/controllers/authController.ts** – Implements registration (hashes passwords with bcrypt), login (verifies password and issues access/refresh tokens), profile retrieval and token refresh.  Tokens contain `userId` and `role` claims.  Access tokens expire after 15 minutes and refresh tokens after 7 days【960374432863727†L372-L385】.
- **src/controllers/productController.ts** – Provides product listing with search, filters and pagination.  Filtering is handled via Prisma queries which automatically parameterise inputs, helping prevent SQL injection【980663577590523†L1124-L1144】.
- **src/controllers/orderController.ts** – Handles order creation: calculates the total from item quantities and product prices, creates a Stripe payment intent and an order record with status `PENDING`.  Payment confirmation updates the order status to `PAID`.  It also exposes endpoints to fetch user orders and admin order lists.
- **src/controllers/adminController.ts** – Admin CRUD operations for products and users.
- **src/utils/validate.ts** – Provides reusable validators for registration, login, product creation and order creation using `express-validator`.  Requests with invalid data return 400 with details.
- **tests** – Example Jest tests using Supertest illustrate how to test the API (e.g., registration logic).  Additional tests could verify authentication flows, order creation and admin access.

## 5 Deployment instructions

### Prerequisites

1. Install **Node.js 18+** and **npm**.
2. Install **Docker** (optional but recommended for uniform deployment).
3. Create a **PostgreSQL** database and note the connection URL.
4. Create a **Stripe** account and obtain a publishable key and secret key (test mode).

### Environment configuration

1. Copy `server/.env.example` to `server/.env` and fill in:
   * `DATABASE_URL` – PostgreSQL connection string.
   * `JWT_SECRET` – random string for signing tokens.
   * `STRIPE_SECRET_KEY` – Stripe secret key (test).
   * `CORS_ORIGIN` – comma‑separated list of allowed front‑end origins (e.g., `http://localhost:5173`).
2. Copy `client/.env.example` to `client/.env` and set `VITE_STRIPE_PUBLISHABLE_KEY` to your Stripe publishable key.

### Local development

To run the project locally, use the following commands from the project root:

    # install dependencies
    cd server && npm install
    cd ../client && npm install

    # apply database migrations (requires PostgreSQL and prisma CLI installed)
    cd ../server
    npx prisma migrate dev --name init

    # start the backend (default port 4000)
    npm run dev

    # start the frontend (default port 5173)
    cd ../client
    npm run dev

Navigate to `http://localhost:5173` in your browser.  You can register a user, browse products, add items to the cart and complete a test purchase using Stripe’s test cards.

### Docker deployment

This repository can be containerised.  Example `Dockerfile` snippets:

*server/Dockerfile*

    FROM node:20-alpine
    WORKDIR /app
    COPY package*.json .
    RUN npm install --production
    COPY prisma ./prisma
    COPY dist ./dist
    ENV NODE_ENV=production
    CMD ["node", "dist/index.js"]

*client/Dockerfile*

    FROM node:20-alpine AS build
    WORKDIR /app
    COPY package*.json .
    RUN npm install
    COPY . .
    RUN npm run build
    FROM nginx:alpine
    COPY --from=build /app/dist /usr/share/nginx/html
    EXPOSE 80

Use a `docker-compose.yml` to orchestrate the services along with a PostgreSQL container.  Set environment variables accordingly.  When deploying to cloud providers (AWS ECS, DigitalOcean, Vercel, Railway etc.), supply secrets via their environment variable settings.

## 6 Security best practices

Security considerations implemented in this project include:

1. **Password hashing** – Passwords are hashed with bcrypt using 12 salt rounds.  The CoreUI article recommends at least 12 rounds to balance security and performance【838635874571931†L47-L67】.
2. **JWT configuration** – Tokens always have an expiration; forgetting to set an expiry can create “forever tokens”【960374432863727†L372-L385】.  Access tokens expire after 15 minutes; refresh tokens expire after 7 days and are stored in http‑only cookies.  Refresh tokens can be rotated or invalidated if compromised.
3. **Helmet and secure headers** – Helmet is used to set various security headers such as Content‑Security‑Policy, Strict‑Transport‑Security, X‑Content‑Type‑Options and more【317264551066354†L165-L190】.  TLS termination is recommended for encrypted traffic【317264551066354†L111-L117】.
4. **Input validation & sanitisation** – `express-validator` is used to validate and sanitise incoming data.  Prisma parameterises queries automatically, reducing the risk of SQL injection attacks (modern ORMs plus input validation and parameterisation are key defences【980663577590523†L1124-L1144】).  The Express documentation emphasises that developers must never trust user input【317264551066354†L132-L146】.
5. **Role‑based access control** – Admin routes are protected by an authorization middleware that checks the user’s role.  Only administrators can perform product CRUD, order management and user management.
6. **Secure cookies** – JWT tokens are optionally stored in http‑only cookies with the `secure` flag in production, preventing client‑side JavaScript from reading them.  Using http‑only cookies mitigates XSS attacks.
7. **Error handling & logging** – A centralised error handler prevents stack traces from leaking to clients.  Morgan logs requests during development; in production, logs should be forwarded to a central logging system.
8. **Dependency management** – Keep Express and other packages up to date.  The Express docs advise avoiding deprecated versions and ensuring dependencies are secure【317264551066354†L100-L109】.

## 7 Testing

The project includes an example Jest test (`server/src/tests/auth.test.ts`) that demonstrates how to test the registration endpoint using Supertest.  Additional tests should cover:

1. **Authentication flow** – registering, logging in, refreshing tokens and logging out.
2. **Authorization** – ensuring admin endpoints reject non‑admin users.
3. **Order creation** – verifying totals are computed correctly and payment intents are created.
4. **Error scenarios** – invalid input (e.g., missing fields, invalid IDs) returns the correct status codes.
5. **UI tests** – using tools like React Testing Library to ensure components render correctly and handle interactions (e.g., adding to cart, checkout flow).

## 8 Documentation

All environment variables are documented in `.env.example` files for both client and server.  This report provides a project overview, installation steps, API description and security notes.  Developers should also refer to Stripe’s documentation when moving from test to live mode.  Screenshots of the UI and wireframes could be added to illustrate the interface; the component files show how pages are structured.  The file structure is logical: `client/src/pages` for pages, `client/src/components` for reusable UI elements, `server/src/controllers` for business logic and `server/src/routes` for routing.

## 9 Future improvement ideas

1. **Full test coverage** – Expand test suites to cover all API endpoints and frontend interactions.  Set up CI pipelines to run tests automatically on pull requests.
2. **Better search & filters** – Implement server‑side full‑text search (e.g., PostgreSQL `tsvector`) and additional filters (brand, rating).  Add sorting options (price ascending/descending, popularity).
3. **Advanced cart persistence** – Persist guest carts in localStorage and synchronise with the server upon login.  Support multiple saved addresses and payment methods.
4. **Email notifications** – Send order confirmation and status update emails using a service like SES or SendGrid.
5. **Image storage** – Integrate an object storage service (AWS S3) for product images.  Allow admins to upload images instead of using external URLs.
6. **Internationalisation** – Support multiple currencies and languages.  Prices could be stored in a separate table with currency codes.
7. **Access logs & rate limiting** – Add rate limiting (e.g., express‑rate‑limit) and more granular logging to detect abusive behaviour.
8. **OAuth & social login** – Add OAuth providers (Google, GitHub, Apple) for easier sign‑up and login.
9. **GraphQL API** – Expose a GraphQL API with typed queries and subscriptions for real‑time updates.  Prisma works well with GraphQL.
10. **Container orchestration** – Deploy using Kubernetes with horizontal scaling.  Use a service mesh to secure inter‑service communication and metrics.

---
This project provides a **complete, production‑ready skeleton** for an online shopping platform that adheres to modern development and security practices.  It can be extended and customised for bespoke requirements while maintaining clean architecture and a pleasant user experience.
