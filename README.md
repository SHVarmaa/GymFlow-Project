# GymFlow Enterprise

A production-quality AI-powered multi-tenant gym management SaaS platform for Web, Android, and iOS.

## Architecture

```
gymflow/
├── apps/
│   ├── web/          # React 19 + Vite + Tailwind v4 (web app)
│   ├── api/          # Node.js + Express + Prisma (REST API)
│   └── mobile/       # Expo + React Native (iOS & Android)
├── packages/
│   └── shared/       # Shared types & utilities
├── functions/
│   └── gymflow-api/  # Zoho Catalyst Advanced IO function
└── web-client/
    └── gymflow-web/  # Catalyst static web hosting output
```

## Roles
| Role | Access |
|------|--------|
| Super Admin | Full platform access, all orgs |
| Org Admin | All branches within their org |
| Branch Owner | Single branch management |
| Trainer | Assigned members, workout templates |
| Member | Own data, community feed |

## Modules
Dashboard · Attendance · Workout · Progress · Body Transformation · Subscription · Payments · Community Feed · Reports · Notifications

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Web Frontend | React 19, TypeScript, Vite, Tailwind v4, React Query v5, Zustand v5 |
| Mobile | Expo SDK 52, React Native, React Navigation v7 |
| API | Node.js, Express 4, TypeScript, Prisma 6, PostgreSQL |
| Auth | JWT (15m access + 7d refresh), bcrypt |
| Hosting | Zoho Catalyst (Advanced IO + Static Web) |

## Getting Started

### Prerequisites
- Node.js >= 20
- PostgreSQL >= 15
- npm >= 11

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example apps/api/.env
# Edit apps/api/.env with your DATABASE_URL, JWT_SECRET, etc.
```

### 3. Set up the database
```bash
cd apps/api
npx prisma migrate dev --name init
npm run db:seed
```

### 4. Run in development
```bash
# Run API + Web simultaneously
npm run dev

# Or separately:
npm run dev --workspace=apps/api    # API on :4000
npm run dev --workspace=apps/web    # Web on :5173
npm run dev --workspace=apps/mobile # Mobile (Expo)
```

## Deploy to Zoho Catalyst

### Prerequisites
1. Install Catalyst CLI: `npm install -g @zoho/catalyst-cli`
2. Login: `catalyst login`
3. Create a Catalyst project or use existing one

### Deploy
```bash
./deploy.sh
```

Or step by step:
```bash
# Build web app
npm run build --workspace=apps/web
mkdir -p web-client/gymflow-web
cp -r apps/web/dist/* web-client/gymflow-web/

# Build API
npm run build --workspace=apps/api
mkdir -p functions/gymflow-api/dist
cp -r apps/api/dist/* functions/gymflow-api/dist/

# Push to Catalyst
catalyst deploy
```

### Environment Variables (Catalyst)
Set these in Catalyst Console → App Configurations:
```
DATABASE_URL
JWT_SECRET
JWT_REFRESH_SECRET
CORS_ORIGIN (your Catalyst web app URL)
```

## API Reference

Base URL: `https://your-app.catalyst.zoho.com/api/v1`

| Resource | Endpoint |
|----------|----------|
| Auth | `POST /auth/login` `POST /auth/register` `POST /auth/refresh` |
| Users | `GET/POST /users` `GET/PUT/DELETE /users/:id` |
| Attendance | `POST /attendance/check-in` `GET /attendance/today` |
| Workouts | `GET/POST /workouts/templates` `POST /workouts/sessions/start` |
| Progress | `GET/POST /progress/logs` `GET/POST /progress/photos` |
| Subscriptions | `GET/POST /subscriptions/plans` `POST /subscriptions/member/:id/subscribe` |
| Payments | `GET/POST /payments` `GET /payments/stats` |
| Community | `GET/POST /community/posts` `POST /community/posts/:id/like` |
| Reports | `GET /reports/revenue` `GET /reports/attendance` |
| Notifications | `GET /notifications` `PUT /notifications/read-all` |

## Mobile App

The mobile app supports iOS and Android via Expo.

```bash
cd apps/mobile
npx expo start          # Start dev server
npx expo run:ios        # Run on iOS simulator
npx expo run:android    # Run on Android emulator
```

### EAS Build (Production)
```bash
npm install -g eas-cli
eas build -p ios        # Build iOS .ipa
eas build -p android    # Build Android .apk/.aab
```

## Database Schema

Key tables: `organizations` → `branches` → `users` → `member_subscriptions` → `payments`

Supporting: `attendance_logs`, `workout_sessions`, `progress_logs`, `transformation_photos`, `community_posts`, `notifications`

Run `cd apps/api && npx prisma studio` to browse data visually.

## Privacy & Compliance

- Profile photos visible only for Trainer and Owner roles
- No public profiles — all data scoped to organization
- HIPAA-ready: all health data encrypted at rest (configure via DB encryption)
- Multi-tenant isolation: all queries filtered by `orgId`
- JWT tokens expire in 15 minutes; refresh tokens invalidated on logout
