# VANTA R — Full-Stack Luxury Automotive Configurator

Full-stack web application for **VANTA R**, pairing the interactive canvas-separated car configurator with a Node.js + Express REST API, MongoDB + Mongoose persistence, JWT access/refresh authentication, client garage management, and an administrator console.

---

## Architecture Overview

- **Frontend**: React 19, Vite, TypeScript, Tailwind CSS v4, React Router v7
- **Backend**: Node.js, Express (`server.ts` on port `3000`), Zod validation, Helmet, CORS, rate limiting, NoSQL operator sanitization
- **Database**: MongoDB with Mongoose ODM (connects to `MONGODB_URI` if configured, or automatically boots a persistent local `mongodb-memory-server` database stored in `.mongodb-data/`)
- **Authentication**: `bcryptjs` password hashing, short-lived JWT access tokens (kept in memory), and `HttpOnly` refresh cookies with rotation & logout revocation

---

## Prerequisites

- **Node.js** `20+` (verified on Node `22.x`)
- **npm** `10+`
- Optional: External **MongoDB** URI (`MONGODB_URI` in `.env`). If omitted, the application runs an embedded persistent MongoDB instance automatically.

---

## Installation & Environment Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file from `.env.example` (optional for local preview; defaults are generated safely in development):
   ```bash
   cp .env.example .env
   ```

   Environment variables in `.env.example`:
   - `MONGODB_URI`: MongoDB connection string (optional — uses persistent local `.mongodb-data/` when omitted)
   - `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET`: Optional 32+ character secrets for signing tokens across restarts
   - `CORS_ORIGIN`: Optional comma-separated allowed origins
   - `ADMIN_SETUP_SECRET`: Optional passcode required on `/admin-setup` when claiming the first admin account

---

## Running the Application

### Development Mode
Runs Express API (`/api/*`) + Vite frontend middleware together on port `3000`:
```bash
npm run dev
```
Open `http://localhost:3000`.

### Production Build & Start
1. Build the React frontend into `dist/`:
   ```bash
   npm run build
   ```
2. Start the production Express server on port `3000`:
   ```bash
   npm start
   ```

---

## Claiming the First Administrator Account

No hardcoded default admin credentials are seeded. To initialize the first administrator:

1. Start the application and navigate to `/admin-setup` (also linked on `/login` when no admin exists yet).
2. Complete the one-time form (if `ADMIN_SETUP_SECRET` is configured in `.env`, enter that passcode).
3. Once the first admin is registered, `/admin-setup` automatically locks, and additional admins can only be promoted from the **Users & Roles** tab inside `/admin`.

---

## Key Routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | VANTA R luxury showcase & hero paint switcher |
| `/models` | Public | Series I vehicle lineup & comparison overview |
| `/models/:slug` | Public | Detailed specifications, powertrains, and atelier options |
| `/configurator` | Public | Interactive paint, forged wheel, interior & package configurator |
| `/configurator/edit/:configId` | Protected | Resume and update a saved configuration |
| `/login`, `/signup` | Public | JWT client authentication |
| `/forgot-password`, `/reset-password` | Public | Time-limited password recovery workflow |
| `/dashboard` | Protected | Client overview, saved builds preview, and recent activity |
| `/configurations` | Protected | Manage, edit, delete, and side-by-side compare builds |
| `/profile` | Protected | Edit profile details, change password, sign out |
| `/contact` | Public | Submit private concierge enquiries |
| `/admin` | Admin | Manage vehicles/pricing, user roles, customer builds, and enquiries |
| `/admin-setup` | One-Time | Claim the initial administrator account |
