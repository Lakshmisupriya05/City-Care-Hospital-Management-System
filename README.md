# City Care HMS — Hospital Management System

Full-stack HMS: Node.js + Express + Prisma (PostgreSQL) backend, Next.js + Tailwind frontend.

## Quick Start (Local)

### 1. Backend setup
```bash
cd backend
cp .env.example .env
# Open .env and set:
#   DATABASE_URL  → your PostgreSQL connection string
#   JWT_SECRET    → any random 32+ character string
#   JWT_REFRESH_SECRET → different random 32+ character string

npm install
npx prisma generate
npx prisma migrate dev --name init
node scripts/seed.js
npm run dev
# Backend runs at http://localhost:5000
```

### 2. Frontend setup
```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
# Frontend runs at http://localhost:3000
```

### 3. Docker (full stack)
```bash
cd backend
cp .env.example .env   # Edit JWT secrets at minimum
docker-compose up -d
docker exec hms_backend npx prisma migrate deploy
docker exec hms_backend node scripts/seed.js
# App at http://localhost:3000
```

## Demo Login Credentials (after seed)

| Role         | Email                  | Password     |
|--------------|------------------------|--------------|
| Admin        | admin@hms.com          | Admin@123    |
| Doctor       | dr.sharma@hms.com      | Doctor@123   |
| Doctor       | dr.reddy@hms.com       | Doctor@123   |
| Receptionist | reception@hms.com      | Staff@123    |
| Nurse        | nurse1@hms.com         | Staff@123    |
| Patient      | patient1@hms.com       | Patient@123  |

## Free-Tier Production Deployment

| Service    | Provider          | Free Tier              |
|------------|-------------------|------------------------|
| PostgreSQL | Neon.tech         | 0.5 GB, always free    |
| Redis      | Upstash           | 10K commands/day free  |
| Backend    | Render.com        | 750 hrs/month free     |
| Frontend   | Vercel            | Unlimited, free        |
| Files      | Cloudinary        | 25 GB free             |
| Email      | Gmail + App pwd   | Free                   |
| SMS        | Twilio            | Trial credit           |

### Deploy Backend to Render
1. Push code to GitHub
2. New Web Service → connect repo → Root: `backend`
3. Build: `npm ci && npx prisma generate`
4. Start: `npm start`
5. Add env vars from `.env.example`
6. After deploy, open Shell: `npx prisma migrate deploy && node scripts/seed.js`

### Deploy Frontend to Vercel
1. Import repo at vercel.com
2. Root directory: `frontend`
3. Add env vars:
   - `NEXT_PUBLIC_API_URL` = `https://your-render-url.onrender.com/api/v1`
   - `NEXT_PUBLIC_SOCKET_URL` = `https://your-render-url.onrender.com`
4. Deploy

## Project Structure

```
hms/
├── backend/
│   ├── prisma/schema.prisma          ← 15 database models
│   ├── scripts/seed.js               ← Demo data seeder
│   ├── src/
│   │   ├── server.js                 ← Entry point
│   │   ├── app.js                    ← Express + Socket.IO
│   │   ├── config/                   ← db, redis, env, logger
│   │   ├── middleware/               ← auth, rbac, errorHandler, rateLimiter
│   │   ├── sockets/                  ← Real-time event handlers
│   │   ├── utils/                    ← PDF, email, SMS, upload, queue
│   │   └── modules/
│   │       ├── auth/                 ← JWT + MFA + refresh tokens
│   │       ├── patients/             ← CRUD + history + timeline
│   │       ├── appointments/         ← Booking + queue + live updates
│   │       ├── ehr/                  ← Records + prescriptions
│   │       ├── lab/                  ← Tests + upload + PDF reports
│   │       ├── billing/              ← Invoices + payments + PDF
│   │       ├── wards/                ← Beds + admissions + discharge
│   │       ├── staff/                ← Staff + attendance logs
│   │       ├── departments/          ← Department management
│   │       ├── chatbot/              ← NLP intent-based assistant
│   │       ├── notifications/        ← Email + SMS via Bull queue
│   │       └── dashboard/            ← Aggregated stats (admin/doctor/patient)
│   ├── Dockerfile
│   ├── docker-compose.yml            ← Postgres + Redis + App
│   └── nginx/nginx.conf              ← Reverse proxy config
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── auth/login/           ← Login with demo credentials
    │   │   ├── dashboard/admin/      ← Stats, charts, alerts
    │   │   ├── dashboard/doctor/     ← Today's schedule
    │   │   ├── dashboard/patient/    ← Patient self-service portal
    │   │   ├── appointments/         ← Live queue + booking modal
    │   │   ├── patients/             ← List, register, detail view
    │   │   ├── ehr/                  ← Split-pane EHR viewer + create
    │   │   ├── lab/                  ← Pipeline + upload + PDF download
    │   │   ├── billing/              ← Invoices + payment modal + PDF
    │   │   ├── wards/                ← Visual bed grid + live updates
    │   │   ├── staff/                ← Staff table + attendance
    │   │   ├── departments/          ← Department cards with doctors
    │   │   ├── chatbot/              ← Conversational AI assistant
    │   │   ├── notifications/        ← Notification history
    │   │   └── settings/             ← Password, MFA, preferences
    │   ├── components/
    │   │   ├── layout/Sidebar.tsx    ← Role-filtered navigation
    │   │   ├── layout/Header.tsx     ← Search + notifications bar
    │   │   ├── shared/StatsCard.tsx
    │   │   ├── shared/StatusBadge.tsx
    │   │   ├── shared/LoadingSkeleton.tsx
    │   │   ├── charts/WeeklyChart.tsx
    │   │   └── charts/BedChart.tsx
    │   ├── lib/api.ts                ← Axios + auto refresh
    │   ├── lib/socket.ts             ← Socket.IO client
    │   ├── store/auth.store.ts       ← Zustand auth state
    │   └── types/index.ts            ← TypeScript interfaces
    └── Dockerfile
```

## Tech Stack

**Backend**: Node.js 20, Express 4, Prisma 5, PostgreSQL 16, Redis 7, Socket.IO 4, Bull.js, PDFKit, Nodemailer, JWT, bcryptjs, Speakeasy (MFA)

**Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, Zustand, TanStack Query, React Hook Form, Chart.js, Socket.IO client, Lucide icons

**DevOps**: Docker, Docker Compose, Nginx, GitHub Actions CI/CD
