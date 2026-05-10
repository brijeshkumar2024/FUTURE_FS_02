# FUTURE_FS_02

Premium full-stack **Client Lead Management System (Mini CRM)** built with React 18, Node.js, Express, MongoDB, and JWT auth.

## Live Scope (Task 2)
- Secure admin authentication (`/api/auth/login`, `/api/auth/register`)
- Protected frontend routes with token persistence
- Complete leads management (CRUD + notes)
- Dashboard analytics with stat cards + charts
- Premium dark glassmorphism UI with responsive mobile/desktop UX

## Tech Stack
- Frontend: React 18, Vite, React Router v6, Axios, Recharts, react-hot-toast
- Backend: Node.js, Express, JWT, bcryptjs, express-validator
- Database: MongoDB + Mongoose

## Features

### Authentication
- JWT-based login/register
- Auth context with `localStorage` token storage
- Axios interceptor adds `Authorization: Bearer <token>`
- Protected routes redirect to login when unauthenticated

### Dashboard
- Greeting header with user name
- 5 animated KPI cards:
  - Total Leads
  - New
  - Contacted
  - Converted
  - Conversion Rate %
- Bar chart: leads by source
- Donut chart: lead status distribution
- Recent leads table with quick status change
- Floating quick action button

### Leads Management
- Server-side pagination (10/page)
- Debounced search
- Status/source filters and sorting
- Table columns:
  - Avatar + Name
  - Email
  - Phone
  - Source
  - Status
  - Notes count
  - Date added
  - Actions
- Add/Edit modal with validation and loading state
- Delete confirmation
- Inline expandable notes panel
- Add note on Enter key
- Optimistic updates for faster UX

### UI/UX
- Dark premium color system + glassmorphism surfaces
- Smooth transitions and hover states
- Skeleton loaders
- Toast notifications
- Custom scrollbar
- Responsive sidebar (desktop) + bottom nav (mobile)
- Custom desktop cursor follower

## Project Structure
- `backend/` Express API + Mongoose models + scripts
- `frontend/` React app (Vite)

## Environment Setup
Create `backend/.env` from `backend/.env.example` and configure:
- `PORT`
- `MONGO_URI`
- `JWT_SECRET`
- `ADMIN_NAME`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

## Run Locally

### Backend
```bash
cd backend
npm install
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Frontend: `http://localhost:5173`
Backend: `http://localhost:5000`

## Seed Admin
From `backend/`:
```bash
npm run seed:admin
```

Default values (if not overridden):
- Email: `admin@crm.local`
- Password: `admin123`

## Seed Sample Leads
From `backend/`:
```bash
npm run seed:sample-leads
```

## Docker
From root:
```bash
docker compose up --build
```

Services:
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`
- MongoDB: `mongodb://localhost:27017/crmdb`

## API Endpoints
- `POST /api/auth/login`
- `POST /api/auth/register`
- `GET /api/leads`
- `POST /api/leads`
- `PUT /api/leads/:id`
- `DELETE /api/leads/:id`
- `POST /api/leads/:id/notes`
- `GET /api/health`