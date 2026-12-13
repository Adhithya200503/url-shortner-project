# LinkFlow — Full-Stack URL Shortener SaaS

LinkFlow is a production-style URL Shortener SaaS inspired by Bitly. It converts long URLs into clean short links, supports custom aliases, enforces UTC expiration windows, records privacy-aware click analytics, and presents real-time insights through a responsive React dashboard backed by Java Spring Boot and PostgreSQL.

---

## Features

- **Secure Authentication**: User registration and login with BCrypt password hashing, JWT authentication stored in HttpOnly cookies, CSRF token protection, and strict per-user resource ownership.
- **URL Shortening & Custom Aliases**: Collision-safe 7-character Base62 short code generation, live custom alias availability checking, and strict HTTP/HTTPS validation.
- **Public HTTP 302 Redirection**: `GET /{shortCode}` validates active status and UTC expiration before recording the click event atomically and issuing an HTTP `302 Found` redirect.
- **Link Management**: Search, status filtering (`ALL`, `ACTIVE`, `INACTIVE`, `EXPIRED`), sorting, pagination, destination/alias/expiration editing, activation toggling, and permanent deletion.
- **Click Analytics**: Account-wide and per-link analytics with Recharts line/area and bar charts, UTC daily click trends, top-performing links, browser/OS/referrer breakdowns, and recent click activity (never exposing raw visitor IP addresses).
- **Modern SaaS UI**: Responsive landing page, registration/login flows, persistent dashboard sidebar, light/dark mode toggle, loading skeletons, and toast notifications.

---

## Architecture

```text
┌─────────────────────────┐        HTTPS / JSON + Cookies        ┌──────────────────────────────┐
│   React SPA (Vercel)    │  ─────────────────────────────────►  │  Spring Boot API (Render)    │
│  Vite + Tailwind +      │   withCredentials + X-XSRF-TOKEN     │  JWT + CSRF + Rate Limiter   │
│  Axios + Recharts       │  ◄─────────────────────────────────  │  Flyway + Spring Data JPA    │
└─────────────────────────┘                                      └──────────────┬───────────────┘
                                                                                │ JDBC / SSL
                                                                                ▼
                                                                 ┌──────────────────────────────┐
                                                                 │   PostgreSQL (Neon / Local)  │
                                                                 │ users, short_links,          │
                                                                 │ click_analytics              │
                                                                 └──────────────────────────────┘
```

### Screenshots
> Add screenshots of your running Landing Page, Dashboard Overview, My Links table, and Analytics charts here after launching locally or deploying.

---

## Technology Stack

- **Frontend**: React 18, Vite, JavaScript, Tailwind CSS, React Router DOM, Axios, Recharts, Lucide React, React Hot Toast, Vitest, React Testing Library
- **Backend**: Java 21, Spring Boot 3.5.6, Spring Web, Spring Data JPA, Spring Security, Spring Boot Validation, Spring Boot Actuator, Hibernate, JJWT 0.12.6, Springdoc OpenAPI / Swagger, Maven, Lombok
- **Database**: PostgreSQL with Flyway migrations (`H2` in PostgreSQL compatibility mode for automated tests)
- **Containerization & Hosting**: Docker, Docker Compose, Neon (PostgreSQL), Render (Spring Boot via Docker), Vercel (React SPA)

---

## Folder Structure

```text
url-shortner-project/
├── backend/
│   ├── src/
│   │   ├── main/java/com/linkflow/
│   │   │   ├── config/
│   │   │   ├── controller/
│   │   │   ├── dto/
│   │   │   │   ├── request/
│   │   │   │   └── response/
│   │   │   ├── entity/
│   │   │   ├── exception/
│   │   │   ├── repository/
│   │   │   ├── security/
│   │   │   ├── service/
│   │   │   ├── util/
│   │   │   └── LinkFlowApplication.java
│   │   ├── main/resources/
│   │   │   ├── db/migration/V1__init_schema.sql
│   │   │   ├── application.yml
│   │   │   └── application-prod.yml
│   │   └── test/
│   ├── .env.example
│   ├── Dockerfile
│   ├── pom.xml
│   └── README.md
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── analytics/
│   │   │   ├── common/
│   │   │   ├── dashboard/
│   │   │   ├── layout/
│   │   │   └── urls/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── test/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   ├── vercel.json
│   └── README.md
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Java**: JDK 21
- **Maven**: 3.9+
- **Node.js**: 20+ (with npm 10+)
- **PostgreSQL**: 15+ (for local non-Docker database) or **Docker Desktop**

---

## Local Installation & Setup

### 1. Database Setup (PostgreSQL)

Create a local PostgreSQL database:

```sql
CREATE DATABASE linkflow;
```

Flyway automatically runs `backend/src/main/resources/db/migration/V1__init_schema.sql` on backend startup to create `users`, `short_links`, `click_analytics`, constraints, and indexes.

### 2. Environment Variables

#### Backend (`backend/.env` or shell environment)
See `backend/.env.example`:

| Variable | Description | Example |
|---|---|---|
| `DATABASE_URL` | PostgreSQL JDBC URL | `jdbc:postgresql://localhost:5432/linkflow` |
| `DATABASE_USERNAME` | PostgreSQL user | `postgres` |
| `DATABASE_PASSWORD` | PostgreSQL password | `postgres` |
| `APP_BASE_URL` | Public URL of backend used to build short links | `http://localhost:8080` |
| `FRONTEND_URL` | Frontend origin | `http://localhost:5173` |
| `CORS_ALLOWED_ORIGINS` | Comma-separated allowed frontend origins | `http://localhost:5173,http://127.0.0.1:5173` |
| `JWT_SECRET` | Cryptographically random secret (min 32 bytes; 64+ chars recommended) | `<random-64-char-string>` |
| `JWT_EXPIRATION_MS` | JWT lifetime in milliseconds | `86400000` |
| `COOKIE_SECURE` | `true` over HTTPS in production, `false` locally | `false` |
| `COOKIE_SAME_SITE` | `Lax` locally, `None` for cross-origin Vercel + Render | `Lax` |
| `PORT` | HTTP server port | `8080` |

#### Frontend (`frontend/.env`)
See `frontend/.env.example`:

```env
VITE_API_BASE_URL=http://localhost:8080
```

### 3. Backend Execution

```bash
cd backend
mvn spring-boot:run
```

API runs at `http://localhost:8080`. Health check: `http://localhost:8080/api/health`.

### 4. Frontend Execution

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

---

## API Documentation

Swagger / OpenAPI interactive documentation is available while the backend is running:
- **Swagger UI**: `http://localhost:8080/swagger-ui.html`
- **OpenAPI Spec**: `http://localhost:8080/v3/api-docs`

### Core Endpoints

| Group | Method | Endpoint | Description |
|---|---|---|---|
| Auth | `GET` | `/api/auth/csrf` | Issue & retrieve CSRF token |
| Auth | `POST` | `/api/auth/register` | Register user & set HttpOnly JWT cookie |
| Auth | `POST` | `/api/auth/login` | Authenticate user & set HttpOnly JWT cookie |
| Auth | `POST` | `/api/auth/logout` | Clear JWT cookie |
| Auth | `GET` | `/api/auth/me` | Get authenticated user profile |
| URLs | `POST` | `/api/urls/shorten` | Create shortened URL |
| URLs | `GET` | `/api/urls/check-alias` | Check custom alias availability |
| URLs | `GET` | `/api/urls` | Paginated, searchable, filterable user links |
| URLs | `GET` | `/api/urls/{id}` | Get link by ID (owner only) |
| URLs | `PUT` | `/api/urls/{id}` | Update destination URL, alias, expiration |
| URLs | `PATCH` | `/api/urls/{id}/status` | Activate or deactivate link |
| URLs | `DELETE` | `/api/urls/{id}` | Delete link (owner only) |
| Redirect | `GET` | `/{shortCode}` | Record click & return HTTP 302 redirect |
| Analytics | `GET` | `/api/analytics/overview` | Account-wide analytics overview |
| Analytics | `GET` | `/api/analytics/{shortCode}` | Detailed analytics for a short link |
| Analytics | `GET` | `/api/analytics/{shortCode}/daily` | Daily UTC click series for a short link |
| Profile | `GET` | `/api/users/profile` | User profile & usage totals |
| Profile | `PUT` | `/api/users/profile` | Update user display name |
| Health | `GET` | `/api/health` | Service health check |

---

## Testing

### Backend Tests (JUnit 5 + Mockito + Spring Boot Test)

```bash
cd backend
mvn test
```

### Frontend Tests (Vitest + React Testing Library)

```bash
cd frontend
npm test
```

---

## Docker Instructions

Run the entire stack (PostgreSQL + Spring Boot Backend + Nginx Frontend) locally:

```bash
docker compose up --build
```

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8080`
- PostgreSQL: `localhost:5432`

---

## Free Cloud Deployment Guide (Neon + Render + Vercel)

Follow these steps to deploy LinkFlow on free-tier cloud services without hardcoding URLs or secrets:

### Step 1: Provision PostgreSQL on Neon
1. Create a free project in **Neon** (<https://neon.tech>).
2. Create a database (e.g. `linkflow`).
3. Copy your Neon connection details (`host`, `database`, `user`, `password`).
4. Construct the JDBC URL:
   ```text
   jdbc:postgresql://<your-neon-host>/<your-db>?sslmode=require
   ```

### Step 2: Deploy Backend on Render (Docker)
1. Push this repository to **GitHub**.
2. In **Render** (<https://render.com>), create a new **Web Service** connected to your GitHub repo:
   - **Root Directory**: `backend`
   - **Runtime**: `Docker`
   - **Instance Type**: `Free`
   - **Health Check Path**: `/api/health`
3. Configure Render **Environment Variables**:
   - `SPRING_PROFILES_ACTIVE=prod`
   - `DATABASE_URL=jdbc:postgresql://<your-neon-host>/<your-db>?sslmode=require`
   - `DATABASE_USERNAME=<neon-user>`
   - `DATABASE_PASSWORD=<neon-password>`
   - `JWT_SECRET=<generate-64-char-random-secret>`
   - `APP_BASE_URL=https://<your-render-service>.onrender.com`
   - `FRONTEND_URL=https://<your-vercel-app>.vercel.app`
   - `CORS_ALLOWED_ORIGINS=https://<your-vercel-app>.vercel.app`
   - `COOKIE_SECURE=true`
   - `COOKIE_SAME_SITE=None`
4. Deploy. Flyway will automatically execute `V1__init_schema.sql` against your Neon database on boot.

### Step 3: Deploy Frontend on Vercel
1. In **Vercel** (<https://vercel.com>), import your GitHub repo:
   - **Root Directory**: `frontend`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
2. Add Environment Variable in Vercel:
   - `VITE_API_BASE_URL=https://<your-render-service>.onrender.com`
3. Deploy. `frontend/vercel.json` handles client-side SPA route rewrites automatically.
4. Once Vercel gives you the live URL, verify `CORS_ALLOWED_ORIGINS` and `FRONTEND_URL` on Render match that exact Vercel origin (no trailing slash).

### Free-Tier Limitations to Expect
- **Render Free Web Services**: Spin down after ~15 minutes of inactivity; the first request after sleep incurs a 30–60 second cold-start delay. Memory is limited to 512 MB (`-XX:MaxRAMPercentage=75.0` is configured in `backend/Dockerfile` to stay within limits).
- **Neon Free Tier**: Compute scales to zero after inactivity (brief ~1–2s wake-up) and includes storage/compute-hour quotas.
- **Vercel Free (Hobby) Tier**: Subject to monthly bandwidth and build-minute limits; commercial usage requires a paid plan.
- **Cross-Origin Cookies**: Because Vercel and Render use different domains (`vercel.app` vs `onrender.com`), `COOKIE_SECURE=true` and `COOKIE_SAME_SITE=None` are required in production. Some privacy browsers that block all third-party cookies by default may require users to allow cookies for the API domain or use a custom domain with a shared root domain.

---

## Future Enhancements

- Custom domain CNAME verification per workspace
- QR code generation & PNG/SVG download for each short link
- Bulk link import/export via CSV
- GeoIP country/city aggregation (using privacy-safe database lookups without storing raw IPs)
- Scheduled background cleanup/archival of expired links
