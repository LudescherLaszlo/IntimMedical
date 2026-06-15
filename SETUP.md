# Intim Medical Tréning – Backend & Integration Guide

This package contains a new **Node.js + TypeScript + Express + Prisma + PostgreSQL**
backend for Dr. Ludescher Gabriella's website, plus the **updated front-end files**
needed to connect the existing React app to it.

```
project/
├── backend/    ← new Express API (Node.js, TypeScript, Prisma, PostgreSQL)
└── frontend/   ← updated files to drop into your existing front-end project
```

---

## 1. How it works

- The **booking page** (`/idopontfoglalas`) and **admin panel** (`/admin`) used to
  store everything in the browser's `localStorage`. They now talk to a real REST API.
- **PostgreSQL** stores two tables: `appointments` and `admin_users`.
- **Prisma** is the ORM used to query PostgreSQL from TypeScript.
- **bcryptjs** hashes the admin password (a pure-JS bcrypt implementation – no native
  build tools required, same algorithm as `bcrypt`).
- The admin login uses a signed **JWT stored in an http-only cookie**. No extra
  session table is needed, which keeps things simple for a low-traffic site.
- `DEFAULT_TIMES` (the daily 08:00–17:30 slot list) lives in both the front end
  (`appointmentStore.ts`, for display) and the backend (`src/constants.ts`, for
  validation) – keep them in sync if you ever change the opening hours.

### Data model

| Table          | Purpose                                                                 |
|-----------------|--------------------------------------------------------------------------|
| `appointments`  | One row per slot that has been booked ("foglalt") or specially opened ("szabad"). Unique on `(date, time)`. |
| `admin_users`   | Admin login accounts (username + bcrypt password hash).                |

### API endpoints

| Method | Path                        | Auth   | Description |
|--------|-----------------------------|--------|-------------|
| GET    | `/api/appointments/available?date=YYYY-MM-DD` | Public | Returns bookable times for a date |
| POST   | `/api/appointments/book`    | Public | Creates a patient booking ("foglalt") |
| POST   | `/api/auth/login`           | Public | Admin login, sets cookie |
| POST   | `/api/auth/logout`          | Public | Clears the login cookie |
| GET    | `/api/auth/me`               | Public | Checks if the admin cookie is valid |
| GET    | `/api/appointments`          | Admin  | Lists all appointments (optional `?date=` / `?status=`) |
| POST   | `/api/appointments`          | Admin  | Adds an appointment / extra slot |
| PUT    | `/api/appointments/:id`      | Admin  | Updates an appointment |
| DELETE | `/api/appointments/:id`      | Admin  | Deletes an appointment |

---

## 2. Prerequisites

- **Node.js** 18+ and npm
- **PostgreSQL** 13+ (locally installed, or a free hosted instance e.g. Neon,
  Supabase, Railway, etc.)

---

## 3. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:

- `DATABASE_URL` – your PostgreSQL connection string, e.g.
  `postgresql://postgres:postgres@localhost:5432/intim_medical?schema=public`
- `JWT_SECRET` – a long random string (e.g. `openssl rand -base64 48`)
- `FRONTEND_URL` – where the React app runs, e.g. `http://localhost:5173`
- `ADMIN_USERNAME` / `ADMIN_PASSWORD` – the admin login you want to use (the
  password is only used once, by the seed script, to create the hashed account)

### Create the database schema

```bash
npx prisma migrate dev --name init
```

This creates the `appointments` and `admin_users` tables in your PostgreSQL
database.

### Create the admin account

```bash
npm run prisma:seed
```

This hashes `ADMIN_PASSWORD` with bcrypt and stores the admin user in the
database. You can re-run this any time (e.g. with a new `ADMIN_PASSWORD`) to
update the password – it's an upsert.

### Run the API

```bash
npm run dev
```

The API now listens on `http://localhost:3001` (or whatever `PORT` you set).
Visit `http://localhost:3001/health` – you should see `{"status":"ok"}`.

### Production build

```bash
npm run build
npm run prisma:deploy   # applies migrations on the production database
npm start
```

---

## 4. Front-end setup

Copy the files from `frontend/` into your existing Figma/Vite project,
**preserving the same paths** (overwrite the originals):

```
src/lib/api.ts                    ← NEW file
src/appointmentStore.ts           ← REPLACES the old localStorage version
src/App.tsx                       ← REPLACES (admin route now checks the API session)
src/components/AdminLogin.tsx     ← REPLACES (calls /api/auth/login)
src/components/AdminPanel.tsx     ← REPLACES (loads/saves via the API)
src/components/AppointmentPage.tsx← REPLACES (loads availability & books via the API)
```

You can delete the duplicate `appointmentStore.ts` that sits at the project
root (outside `src/`) – only the one inside `src/` is used by the components.

No new npm packages are required on the front end – everything uses the
browser's built-in `fetch`.

### Configure the API URL

```bash
cp .env.example .env
```

Edit `.env`:

```
VITE_API_BASE_URL="http://localhost:3001/api"
```

Then run the front end as usual:

```bash
npm i
npm run dev
```

---

## 5. Trying it out

1. Start the backend (`npm run dev` in `backend/`).
2. Start the front end (`npm run dev` in your project).
3. Open the site, go to **Időpontfoglalás**, pick a free slot and book it –
   it's now saved in PostgreSQL.
4. Go to **/admin**, log in with the `ADMIN_USERNAME` / `ADMIN_PASSWORD` you
   set in the backend `.env`, and you'll see the booking in the table. Try
   editing, adding a "szabad" slot, and deleting an entry.
5. Refresh the page – the admin session persists via the cookie until it
   expires (`JWT_EXPIRES_IN`, default 8 hours) or you click "Kilépés".

---

## 6. Deploying (front end and backend on different domains)

If the React app and the API end up on **different domains** (common with
static hosting + a separate API server), browsers require cookies to be
`Secure` + `SameSite=None` for cross-site requests. In the backend `.env`,
set:

```
COOKIE_SECURE=true
```

This requires the API to be served over **HTTPS**. Also make sure
`FRONTEND_URL` exactly matches the deployed front-end origin (including
`https://`), since it's used for the CORS allow-list.

If both are served from the same domain (e.g. the API is reverse-proxied
under `/api` on the same domain as the site), you can leave
`COOKIE_SECURE=false` and `SameSite=Lax` works fine.

---

## 7. Security checklist before going live

- [ ] Set a strong, unique `JWT_SECRET`
- [ ] Set a strong `ADMIN_PASSWORD` before running `npm run prisma:seed`
       (never leave it as `changeme123`)
- [ ] Set `COOKIE_SECURE=true` and serve the API over HTTPS in production
- [ ] Keep the `.env` file out of version control (already covered by
       `.gitignore`)
- [ ] Take regular backups of the PostgreSQL database (it now holds patient
       contact details)
