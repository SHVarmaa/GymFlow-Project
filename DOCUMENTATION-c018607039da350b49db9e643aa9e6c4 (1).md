# GetFit — Full App Documentation

> **Version:** 1.0.0  
> **Platform:** Web · iOS · Android  
> **Hosted on:** Zoho Catalyst  

---

## Table of Contents

1. [Overview](#1-overview)
2. [Architecture](#2-architecture)
3. [Roles & Permissions](#3-roles--permissions)
4. [Getting Started (Local Dev)](#4-getting-started-local-dev)
5. [Environment Variables](#5-environment-variables)
6. [Web App — Pages & Features](#6-web-app--pages--features)
7. [Mobile App](#7-mobile-app)
8. [REST API Reference](#8-rest-api-reference)
9. [Authentication](#9-authentication)
10. [Database Schema](#10-database-schema)
11. [Deploying to Zoho Catalyst](#11-deploying-to-zoho-catalyst)
12. [Project Structure](#12-project-structure)
13. [Tech Stack](#13-tech-stack)

---

## 1. Overview

GetFit is an AI-powered, multi-tenant gym management SaaS platform. It replaces paper registers, WhatsApp groups, and Excel sheets with a single unified platform for gym owners, trainers, and members.

**Key capabilities:**

- Live admin dashboard with revenue, attendance, and expiry alerts
- Trainer client management with session logging
- Member workout tracking, body transformation visualizer, and streak gamification
- Subscription and payment management
- Community feed for gym announcements
- Revenue and attendance reporting with charts
- Demo mode — walk through all roles without signing up

---

## 2. Architecture

```
getfit/
├── apps/
│   ├── web/          # React 19 + Vite + Tailwind v4  (port 5173)
│   ├── api/          # Node.js + Express + Prisma      (port 4000)
│   └── mobile/       # Expo SDK 52 + React Native
├── packages/
│   └── shared/       # Shared TypeScript types & utilities
├── functions/
│   └── gymflow-api/  # Zoho Catalyst Advanced IO function (compiled API)
└── web-client/
    └── gymflow-web/  # Catalyst static web hosting output (compiled web)
```

The monorepo is managed with **Turborepo**. All three apps share types from `packages/shared`.

---

## 3. Roles & Permissions

| Role | Description | Key Access |
|------|-------------|------------|
| `SUPER_ADMIN` | Full platform access across all orgs | Everything |
| `ORG_ADMIN` | Manages all branches within their organisation | All branch data, reports, user management |
| `BRANCH_OWNER` | Manages a single branch | Branch members, subscriptions, payments, trainers |
| `TRAINER` | Assigned to members at a branch | Own clients, workout templates, attendance view |
| `MEMBER` | End user of the gym | Own data, workout logs, progress, community |

### Role hierarchy in the API

```
SUPER_ADMIN
    └── ORG_ADMIN
            └── BRANCH_OWNER
                    └── TRAINER
                            └── MEMBER
```

Every API query is org-scoped and branch-scoped — no data leaks between tenants.

---

## 4. Getting Started (Local Dev)

### Prerequisites

| Tool | Minimum version |
|------|----------------|
| Node.js | 20.x |
| npm | 11.x |
| PostgreSQL | 15.x |

### Install dependencies

```bash
npm install
```

### Configure environment

```bash
cp .env.example apps/api/.env
# Edit apps/api/.env — see Section 5
```

### Set up the database

```bash
cd apps/api
npx prisma migrate dev --name init
npm run db:seed
```

### Run all apps simultaneously

```bash
npm run dev
```

Or individually:

```bash
npm run dev --workspace=apps/api    # API on http://localhost:4000
npm run dev --workspace=apps/web    # Web on http://localhost:5173
npm run dev --workspace=apps/mobile # Expo dev server
```

---

## 5. Environment Variables

Set these in `apps/api/.env` for local development. For production, set them in **Catalyst Console → App Configurations**.

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `JWT_SECRET` | Yes | Secret for signing access tokens |
| `JWT_REFRESH_SECRET` | Yes | Secret for signing refresh tokens |
| `JWT_ACCESS_EXPIRY` | No | Access token TTL (default: `15m`) |
| `JWT_REFRESH_EXPIRY` | No | Refresh token TTL (default: `7d`) |
| `CORS_ORIGIN` | Yes (prod) | Allowed origin(s), comma-separated |
| `PORT` | No | API port (default: `4000`) |
| `NODE_ENV` | No | `development` or `production` |

---

## 6. Web App — Pages & Features

All routes live under the main `Layout` (sidebar + top bar). Unauthenticated visitors are redirected to `/demo`.

### `/demo` — Role Selector (Demo Landing)

Entry point for the app. Presents three tiles:

- **Admin** — logs in as `admin@getfit.app` (role: `ORG_ADMIN`)
- **Trainer** — logs in as `sam@getfit.app` (role: `TRAINER`)
- **Member** — logs in as `jordan@getfit.app` (role: `MEMBER`)

No sign-up required. A floating **Demo Bar** appears at the top of all pages for switching roles mid-session.

---

### `/dashboard` — Dashboard

Role-aware dashboard that renders a different view per role.

**Admin view:**
- 4 interactive stat tiles: Active Members, Today's Check-ins, Monthly Revenue (₹), Expiring Soon
- Weekly attendance ring chart (Mon–Fri circular rings)
- Live activity timeline (check-ins, payments, subscriptions)
- Top 5 member streaks leaderboard
- Subscriptions expiring in the next 7 days
- Monthly revenue bar chart (Recharts)
- Client arrivals line chart

**Trainer view:**
- Client list with streak badges and last-seen timestamps
- Upcoming sessions summary
- Quick workout log launcher

**Member view:**
- Personal streak badge and achievement cards
- Today's planned workout
- Progress summary (weight, reps logged)
- Quick check-in button

---

### `/attendance` — Attendance

- Table of today's check-ins (name, time, duration)
- Check-in / check-out actions
- Member attendance history view
- Stats: daily average, peak hours

---

### `/members` — Members

- Paginated member list with search and filter by status
- Member cards showing name, plan, streak, and join date
- Click through to individual member profile (`/members/:id`)

**Member Profile (`/members/:id`):**
- Personal details (DOB, blood group, emergency contact, height, weight)
- Active subscription and payment history
- Attendance history
- Workout sessions log
- Transformation photo gallery

---

### `/workouts` — Workout Sessions

- List of all logged workout sessions with duration and exercises
- Start a new session from a template
- Mark session complete

### `/workouts/templates` — Workout Templates

- Browse and search templates by muscle group
- Trainers and admins can create / edit / delete templates
- Each template contains: name, description, target muscle group, list of exercises (sets × reps × weight)

---

### `/progress` — Progress Logs

- Weight, body fat, and measurement logs over time
- Line charts for trends (Recharts)
- Log a new entry (weight, body fat %, chest/waist/hip measurements)

---

### `/transformation` — Body Transformation

Two interactive sections:

**Weight Visualizer:**
- Drag a slider (50 kg – 130 kg) and watch the SVG body silhouette morph in real time
- BMI is calculated automatically (height fixed at 175 cm as demo baseline)
- Colour-coded BMI meter: Underweight (blue) · Normal (green) · Overweight (yellow) · Obese (red)

**Transformation Photos:**
- Before / after photo grid
- Upload new transformation photo with date label
- Photos scoped per member (visible only to Trainer and Owner roles)

---

### `/subscriptions` — Subscriptions

- List of subscription plans (Monthly, Quarterly, Annual, etc.) with pricing
- Admins/owners can create, edit, or delete plans
- Assign a plan to a member with a start date
- View all active, expiring, and expired member subscriptions
- Pause or cancel a subscription

---

### `/payments` — Payments

- Full payment ledger (member, amount, method, status, date)
- Filter by status: Pending · Success · Failed · Refunded
- Payment methods: Cash · Card · UPI · Net Banking · Wallet
- Revenue stats tile (total collected, pending, refunded)
- Record a new payment manually

---

### `/community` — Community Feed

- Scrollable post feed (announcements, achievements, gym news)
- Like and unlike posts
- Comment on posts
- Create a new post (any authenticated user)
- Delete own post (admins can delete any post)

---

### `/reports` — Reports *(Admin/Super Admin only)*

Four report types with date-range filters:

| Report | Charts |
|--------|--------|
| Revenue | Monthly bar chart, payment method breakdown |
| Attendance | Daily check-ins line chart, peak hours heatmap |
| Members | New joins per month, active vs. inactive |
| Subscriptions | Plan distribution, renewal rate |

---

### `/trainers` — Trainers List *(Admin/Owner only)*

- All trainers at the branch with assigned client count
- Trainer profile cards

### `/trainers/my-clients` — My Clients *(Trainer only)*

- List of trainer's assigned members
- Quick view of each client's last workout, streak, and active plan

---

### `/settings` — Settings

- Profile edit (name, phone, email, emergency contact)
- Change password
- Notification preferences

---

## 7. Mobile App

Built with **Expo SDK 52** and **React Native**. Supports iOS and Android.

### Screens

| Screen | Description |
|--------|-------------|
| Auth | Login screen |
| Dashboard | Role-aware summary |
| Attendance | Check-in / check-out |
| Workout | Log sessions, browse templates |
| Progress | Log and view weight/measurement history |
| Community | Feed, likes, comments |

### Running the mobile app

```bash
cd apps/mobile
npx expo start          # Start Expo dev server (scan QR with Expo Go)
npx expo run:ios        # Build and launch on iOS simulator
npx expo run:android    # Build and launch on Android emulator
```

### Production builds (EAS)

```bash
npm install -g eas-cli
eas build -p ios        # Build iOS .ipa
eas build -p android    # Build Android .apk / .aab
```

---

## 8. REST API Reference

**Base URL (development):** `http://localhost:4000/api/v1`  
**Base URL (production):** `https://<project-id>.catalystserverless.com/api/v1`

All endpoints (except `/auth/login`, `/auth/register`, `/auth/forgot-password`) require a `Bearer` token in the `Authorization` header.

---

### Authentication `/auth`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/register` | None | Create a new user account |
| POST | `/auth/login` | None | Login; returns access + refresh tokens |
| POST | `/auth/refresh` | None | Exchange refresh token for a new access token |
| POST | `/auth/logout` | Bearer | Invalidate the current refresh token |
| POST | `/auth/forgot-password` | None | Send password reset email |
| POST | `/auth/reset-password` | None | Reset password with token from email |

**Rate limit:** `/auth/login`, `/auth/register`, `/auth/forgot-password` — 10 requests per 15 minutes per IP.

---

### Users `/users`

| Method | Path | Roles | Description |
|--------|------|-------|-------------|
| GET | `/users/profile` | All | Get own profile |
| GET | `/users` | All | List users (scoped by org/branch) |
| POST | `/users` | ORG_ADMIN, BRANCH_OWNER | Create a new user |
| GET | `/users/:id` | All | Get a user by ID |
| PUT | `/users/:id` | All (own), Admin | Update user |
| DELETE | `/users/:id` | ORG_ADMIN, SUPER_ADMIN | Delete user |

---

### Attendance `/attendance`

| Method | Path | Roles | Description |
|--------|------|-------|-------------|
| POST | `/attendance/check-in` | All | Record a check-in |
| POST | `/attendance/check-out` | All | Record a check-out |
| GET | `/attendance/today` | TRAINER+ | Today's check-ins for the branch |
| GET | `/attendance/stats` | BRANCH_OWNER+ | Attendance statistics |
| GET | `/attendance/member/:id` | All | A member's attendance history |

---

### Workouts `/workouts`

| Method | Path | Roles | Description |
|--------|------|-------|-------------|
| GET | `/workouts/exercises` | All | List all exercises |
| POST | `/workouts/exercises` | TRAINER+ | Create a new exercise |
| GET | `/workouts/templates` | All | List workout templates |
| POST | `/workouts/templates` | TRAINER+ | Create a template |
| PUT | `/workouts/templates/:id` | TRAINER+ | Update a template |
| DELETE | `/workouts/templates/:id` | TRAINER+ | Delete a template |
| POST | `/workouts/sessions/start` | All | Start a workout session |
| GET | `/workouts/sessions` | All | List sessions (own or branch) |
| PUT | `/workouts/sessions/:id/complete` | All | Complete a session |

---

### Progress `/progress`

| Method | Path | Roles | Description |
|--------|------|-------|-------------|
| GET | `/progress/logs` | All | Get progress logs (own or by member ID) |
| POST | `/progress/logs` | All | Add a progress log entry |
| GET | `/progress/photos` | All | Get transformation photos |
| POST | `/progress/photos` | All | Upload a transformation photo |

---

### Subscriptions `/subscriptions`

| Method | Path | Roles | Description |
|--------|------|-------|-------------|
| GET | `/subscriptions/plans` | All | List subscription plans |
| POST | `/subscriptions/plans` | BRANCH_OWNER+ | Create a plan |
| PUT | `/subscriptions/plans/:id` | BRANCH_OWNER+ | Update a plan |
| DELETE | `/subscriptions/plans/:id` | ORG_ADMIN, SUPER_ADMIN | Delete a plan |
| GET | `/subscriptions/expiring-soon` | BRANCH_OWNER+ | Subscriptions expiring within 7 days |
| GET | `/subscriptions/member/:memberId/active` | All | Get a member's active subscription |
| POST | `/subscriptions/member/:memberId/subscribe` | BRANCH_OWNER+ | Subscribe a member to a plan |
| PUT | `/subscriptions/:id/status` | BRANCH_OWNER+ | Update subscription status |

---

### Payments `/payments`

> Requires role `BRANCH_OWNER`, `ORG_ADMIN`, or `SUPER_ADMIN` for all endpoints.

| Method | Path | Description |
|--------|------|-------------|
| GET | `/payments` | List all payments |
| POST | `/payments` | Record a payment |
| GET | `/payments/stats` | Revenue stats |
| PUT | `/payments/:id/status` | Update payment status |

---

### Community `/community`

| Method | Path | Roles | Description |
|--------|------|-------|-------------|
| GET | `/community/posts` | All | List posts |
| POST | `/community/posts` | All | Create a post |
| DELETE | `/community/posts/:id` | All (own), Admin | Delete a post |
| POST | `/community/posts/:id/like` | All | Like a post |
| DELETE | `/community/posts/:id/like` | All | Unlike a post |
| POST | `/community/posts/:id/comments` | All | Add a comment |
| GET | `/community/posts/:id/comments` | All | List comments on a post |

---

### Reports `/reports`

> Requires role `ORG_ADMIN` or `SUPER_ADMIN`.

| Method | Path | Description |
|--------|------|-------------|
| GET | `/reports/revenue` | Revenue report with date-range filter |
| GET | `/reports/attendance` | Attendance report |
| GET | `/reports/members` | Member growth report |
| GET | `/reports/subscriptions` | Subscription report |

---

### Health Check

```
GET /health
```

Returns `{ status: "healthy", uptime, timestamp, env }`. No authentication required.

---

## 9. Authentication

### Flow

```
Client                          API
  |--POST /auth/login ---------->|
  |<-- { accessToken, refreshToken } --|
  |                               |
  |--GET /users/profile           |
  |  Authorization: Bearer <accessToken> -->|
  |<-- { user } ------------------|
  |                               |
  |  (accessToken expires in 15m) |
  |--POST /auth/refresh           |
  |  { refreshToken } ----------->|
  |<-- { accessToken } -----------|
```

### Token details

| Token | TTL | Storage |
|-------|-----|---------|
| Access Token | 15 minutes | In-memory (React state) |
| Refresh Token | 7 days | HTTP-only cookie or secure storage |

### JWT payload

```json
{
  "sub": "user-id",
  "role": "ORG_ADMIN",
  "orgId": "org-id",
  "branchId": "branch-id",
  "iat": 1700000000,
  "exp": 1700000900
}
```

---

## 10. Database Schema

Managed by **Prisma 6** with **PostgreSQL 15**.

### Core tables

```
organizations
    └── branches
            └── users
                    ├── member_subscriptions ──> subscription_plans
                    ├── payments
                    ├── attendance_logs
                    ├── workout_sessions ──> workout_templates
                    │       └── workout_session_exercises
                    ├── progress_logs
                    ├── transformation_photos
                    ├── community_posts
                    │       ├── post_likes
                    │       └── post_comments
                    └── notifications
```

### Key types

```typescript
type Role = 'SUPER_ADMIN' | 'ORG_ADMIN' | 'BRANCH_OWNER' | 'TRAINER' | 'MEMBER'

type SubscriptionStatus = 'ACTIVE' | 'INACTIVE' | 'EXPIRED' | 'PAUSED' | 'CANCELLED'

type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED'

type PaymentMethod = 'CASH' | 'CARD' | 'UPI' | 'NET_BANKING' | 'WALLET'

type MuscleGroup =
  'CHEST' | 'BACK' | 'SHOULDERS' | 'ARMS' | 'CORE' |
  'LEGS' | 'GLUTES' | 'FULL_BODY' | 'CARDIO'

type NotificationType =
  'ATTENDANCE' | 'PAYMENT' | 'SUBSCRIPTION' | 'WORKOUT' | 'ANNOUNCEMENT' | 'COMMUNITY'
```

### Browsing the database

```bash
cd apps/api
npx prisma studio   # Opens a visual browser at http://localhost:5555
```

---

## 11. Deploying to Zoho Catalyst

### Prerequisites

1. Install the Catalyst CLI:
   ```bash
   npm install -g @zoho/catalyst-cli
   ```
2. Login:
   ```bash
   catalyst login
   ```
3. Create or link a Catalyst project in the console.

### One-command deploy

```bash
./deploy.sh
```

### Manual step-by-step

```bash
# 1. Build the web app
npm run build --workspace=apps/web
mkdir -p web-client/gymflow-web
cp -r apps/web/dist/* web-client/gymflow-web/

# 2. Build the API
npm run build --workspace=apps/api
mkdir -p functions/gymflow-api/dist
cp -r apps/api/dist/* functions/gymflow-api/dist/

# 3. Push to Catalyst
catalyst deploy
```

### Catalyst project config (`catalyst-config.json`)

```json
{
  "project_name": "gymflow",
  "functions": {
    "gymflow-api": {
      "entry_file": "functions/gymflow-api/index.js",
      "runtime": "nodejs18.x",
      "timeout": 29,
      "memory": 512,
      "type": "Advanced IO"
    }
  },
  "web_client": {
    "gymflow-web": {
      "dist": "web-client/gymflow-web",
      "spa": true
    }
  }
}
```

### Post-deploy: set environment variables

In **Catalyst Console → App Configurations**, set:

```
DATABASE_URL
JWT_SECRET
JWT_REFRESH_SECRET
CORS_ORIGIN   ← your Catalyst web app URL
```

---

## 12. Project Structure

```
getfit/
├── apps/
│   ├── web/
│   │   └── src/
│   │       ├── components/
│   │       │   ├── layout/       # Layout.tsx, Sidebar.tsx
│   │       │   ├── ui/           # Button, Badge, Modal, CircularRing, StreakBadge, etc.
│   │       │   └── workout/      # WorkoutLogger
│   │       ├── pages/
│   │       │   ├── demo/         # DemoLanding (role selector)
│   │       │   ├── dashboard/    # Admin · Trainer · Member dashboards
│   │       │   ├── attendance/
│   │       │   ├── members/      # Members list + MemberProfile
│   │       │   ├── workout/      # Sessions + Templates
│   │       │   ├── progress/
│   │       │   ├── transformation/
│   │       │   ├── subscriptions/
│   │       │   ├── payments/
│   │       │   ├── community/
│   │       │   ├── reports/
│   │       │   ├── trainers/     # Trainers list + MyClients
│   │       │   └── settings/
│   │       ├── stores/           # authStore.ts, uiStore.ts (Zustand)
│   │       ├── lib/              # mockData.ts, api client, utils
│   │       ├── hooks/
│   │       └── types/
│   │
│   ├── api/
│   │   └── src/
│   │       ├── controllers/      # One controller per resource
│   │       ├── routes/           # One router per resource
│   │       ├── middleware/       # auth.ts (JWT), rbac.ts (requireRole)
│   │       ├── lib/              # jwt.ts, prisma client
│   │       ├── services/
│   │       └── utils/
│   │
│   └── mobile/
│       └── src/
│           ├── screens/          # attendance, auth, community, dashboard, progress, workout
│           ├── navigation/
│           ├── stores/
│           ├── hooks/
│           └── lib/
│
├── packages/
│   └── shared/
│       └── src/
│           ├── types/            # Role, User, SubscriptionStatus, etc.
│           └── utils/
│
├── functions/
│   └── gymflow-api/              # Compiled API for Catalyst Advanced IO
│
├── web-client/
│   └── gymflow-web/              # Compiled web app for Catalyst static hosting
│
├── catalyst-config.json
├── turbo.json
├── package.json
└── deploy.sh
```

---

## 13. Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Web Frontend | React | 19.x |
| Web Frontend | TypeScript | 5.8.x |
| Web Frontend | Vite | Latest |
| Web Frontend | Tailwind CSS | v4 |
| Web Frontend | React Router | v7 |
| Web Frontend | TanStack Query | v5 |
| Web Frontend | Zustand | v5 |
| Web Frontend | Framer Motion | v12 |
| Web Frontend | Recharts | Latest |
| Web Frontend | Radix UI | Latest |
| Web Frontend | Lucide React | Latest |
| Mobile | Expo SDK | 52 |
| Mobile | React Native | Latest |
| Mobile | React Navigation | v7 |
| API | Node.js | 20.x |
| API | Express | 4.x |
| API | Prisma ORM | 6.x |
| API | PostgreSQL | 15.x |
| API | jsonwebtoken | 9.x |
| API | bcryptjs | 3.x |
| API | Helmet + CORS | Latest |
| API | express-rate-limit | 7.x |
| Monorepo | Turborepo | 2.x |
| Hosting | Zoho Catalyst | Advanced IO + Static Web |

---

*GetFit — built with Zoho Catalyst*
