# Gather — Service Provider Onboarding Portal

A JavaScript-only MERN application for provider onboarding and admin application review. It includes a React provider portal, an Express REST API, MongoDB persistence, JWT authentication, role-based routes, profile and document uploads, application status tracking, and an admin review queue.

## Live Demo & Admin Credentials

- **Frontend:** https://trizen-assignment.vercel.app/
- **Backend API Health:** https://trizen-assignment-1.onrender.com/api/health
- **Admin Email:** `admin@example.com`
- **Admin Password:** `ChangeMe123!`

> Providers can sign up directly from the `/register` page. Admin accounts cannot be created via public signup and are seeded via `npm run seed:admin --prefix server` (defaults in `.env.example`).

## Stack

- React 18 and Vite (JavaScript and JSX)
- Node.js and Express
- MongoDB and Mongoose
- JWT sessions and bcrypt password hashing
- Multer uploads (JPG, PNG, WEBP, PDF; up to 5 MB per file)

## Requirements

- Node.js 20 or later
- npm
- MongoDB Community Server running locally, or a MongoDB connection string

## Get started

1. Copy `.env.example` to `server/.env` and update the values. `JWT_SECRET` should be a long random value. Set a private admin email and password before seeding the admin user.
2. Install root and app dependencies:

   ```bash
   npm ci
   npm ci --prefix server
   npm ci --prefix client
   ```

3. Start MongoDB.
4. Create the admin login once:

   ```bash
   npm run seed:admin --prefix server
   ```

5. Start the API and frontend:

   ```bash
   npm run dev
   ```

6. Open [http://127.0.0.1:5173](http://127.0.0.1:5173). The API health endpoint is [http://127.0.0.1:5000/api/health](http://127.0.0.1:5000/api/health). If you change `PORT`, set the matching `VITE_API_URL` in `client/.env` (for example, `http://127.0.0.1:5001/api`).

The provider signup page is public. Admins are created with the seed command and cannot be created through provider signup. Upload files are stored under `server/uploads/`; keep that directory private and back it up with your database.

## Environment variables

| Name | Purpose | Default |
| --- | --- | --- |
| `PORT` | API port | `5000` |
| `MONGODB_URI` | MongoDB connection | `mongodb://127.0.0.1:27017/provider_portal` |
| `JWT_SECRET` | Signing key for JWT sessions | Required |
| `JWT_EXPIRES_IN` | Session lifetime | `7d` |
| `CLIENT_ORIGIN` | Allowed browser origin(s), comma-separated | `http://localhost:5173` |
| `ADMIN_NAME` | Name assigned by the admin seed command | `Portal Admin` |
| `ADMIN_EMAIL` | Admin account email | Required for seed |
| `ADMIN_PASSWORD` | Admin password | Required for seed |

Frontend API URL can be overridden with `VITE_API_URL` when creating a `client/.env` file. Its default uses the browser's local hostname and port `5000`.

## Main workflows

### Provider

1. Create an account and sign in.
2. Add a phone number, introduction, service categories, skills, experience, and service area.
3. Upload a profile photo and verification documents.
4. Submit the completed application for review.
5. Check the application status and admin remarks in the portal. Rejected applications can be updated and resubmitted. Profiles become read-only once approved.

### Administrator

1. Seed an admin account using the environment settings above.
2. Sign in with that account.
3. Review dashboard counts and filter or search the provider list.
4. Open a provider profile, download submitted documents, and approve it or return it with a required remark.

## API overview

All endpoints return JSON except file downloads. Authenticated routes use `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Create provider account |
| `POST` | `/api/auth/login` | Public | Sign in |
| `GET` | `/api/auth/me` | Signed in | Get current account |
| `GET` / `PATCH` | `/api/provider/profile` | Provider | Read or update profile |
| `POST` | `/api/provider/photo` | Provider | Upload profile photo (`photo`) |
| `GET` | `/api/provider/photo` | Provider | View own profile photo |
| `POST` | `/api/provider/documents` | Provider | Upload documents (`files[]`, optional `labels[]`) |
| `GET` | `/api/provider/documents/:documentId/file` | Provider | Download own document |
| `DELETE` | `/api/provider/documents/:documentId` | Provider | Remove own document before approval |
| `POST` | `/api/provider/submit` | Provider | Submit a complete profile for review |
| `GET` | `/api/admin/stats` | Admin | Dashboard totals |
| `GET` | `/api/admin/providers` | Admin | Search, filter, and paginate providers |
| `GET` | `/api/admin/providers/:id` | Admin | Read provider application |
| `PATCH` | `/api/admin/providers/:id/review` | Admin | Approve or reject with a remark |
| `GET` | `/api/admin/providers/:id/documents/:documentId/file` | Admin | Download submitted document |
| `GET` | `/api/admin/providers/:id/photo` | Admin | View provider photo |

An importable Postman collection is in `postman/Provider-Onboarding.postman_collection.json`. Set its `baseUrl`, `providerToken`, `adminToken`, and `providerId` variables after signing in.

## Demo walkthrough

See [docs/demo-script.md](docs/demo-script.md) for a 3–5 minute walkthrough covering provider signup, profile completion, document upload, and the administrator review flow.

## Project structure

```text
client/
  src/pages/        Provider and admin screens
  src/components/   Shared UI pieces
  src/api.js        API client and session token header
server/
  src/config/       MongoDB connection
  src/middleware/   Authentication, roles, upload validation
  src/models/       Mongoose user and application model
  src/routes/       Auth, provider, and admin APIs
  src/seedAdmin.js  Admin account setup
postman/            Importable REST API collection
```

## Scope

The optional bonus items in the assignment are intentionally excluded: email notifications, Google login, Docker, Swagger documentation, deployment, and dark mode. The project source uses JavaScript and JSX throughout; it does not use TypeScript.
