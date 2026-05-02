# STEM Mentorship Platform — Task Breakdown

Status legend: `[ ]` todo · `[~]` in progress · `[x]` done

---

## Phase 0 — Project Scaffold

### T0.1 — Repository & tooling
- [ ] Initialise monorepo root with `package.json` (workspaces: frontend, backend)
- [ ] Add root `.gitignore` (node_modules, dist, .env, uploads/)
- [ ] Add `.env.example` with all required variables:
  ```
  DB_HOST, DB_PORT, DB_USER, DB_PASS, DB_NAME
  JWT_SECRET, JWT_REFRESH_SECRET
  JWT_EXPIRY=15m, JWT_REFRESH_EXPIRY=7d
  SMTP_HOST, SMTP_PORT, SMTP_FROM
  FRONTEND_URL
  AWS_REGION, AWS_S3_BUCKET  (optional, for future)
  ```
- [ ] Write `docker-compose.yml`:
  - Service: `postgres` (image: postgres:15-alpine, volume, healthcheck)
  - Service: `mailhog` (image: mailhog/mailhog, ports 1025/8025)
  - Service: `backend` (Dockerfile, depends_on postgres + mailhog)
  - Service: `frontend` (Dockerfile, depends_on backend)
- [ ] Add root `Makefile` with shortcuts: `make dev`, `make seed`, `make reset-db`

### T0.2 — Backend scaffold
- [ ] `cd backend && npm init -y`
- [ ] Install deps: `express`, `sequelize`, `sequelize-typescript`, `pg`, `jsonwebtoken`, `bcryptjs`, `nodemailer`, `multer`, `cors`, `helmet`, `express-rate-limit`, `dotenv`, `zod`
- [ ] Install dev deps: `typescript`, `ts-node-dev`, `@types/*`
- [ ] Configure `tsconfig.json` (strict, decorators enabled for Sequelize)
- [ ] Create `src/index.ts` with Express app bootstrap, middleware stack, route mounting
- [ ] Create `src/config/database.ts` — Sequelize connection singleton
- [ ] Create `src/config/env.ts` — validated env object (Zod)
- [ ] Write `backend/Dockerfile` (multi-stage: build + production)

### T0.3 — Frontend scaffold
- [ ] `cd frontend && npm create vite@latest . -- --template react-ts`
- [ ] Install deps: `react-router-dom`, `axios`, `zustand`, `react-hook-form`, `zod`, `@hookform/resolvers`, `recharts`, `react-query` (or `@tanstack/react-query`), `lucide-react`
- [ ] Install dev deps: `tailwindcss`, `postcss`, `autoprefixer`, `@tailwindcss/forms`
- [ ] Configure Tailwind + PostCSS
- [ ] Set up React Router with layout routes (PublicLayout, AuthLayout, MenteeLayout, MentorLayout, AdminLayout)
- [ ] Create Axios instance in `src/api/client.ts` with base URL from env and interceptors (attach JWT, refresh on 401)
- [ ] Write `frontend/Dockerfile` (Vite build + nginx serve)

---

## Phase 1 — Database Models & Seed Data

### T1.1 — Sequelize models
- [ ] `User` model — fields per schema in SPECS; hooks: beforeCreate hash password, beforeUpdate hash if changed
- [ ] `Interest` model
- [ ] `UserInterest` join model (belongsToMany)
- [ ] `CareerPath` model
- [ ] `CareerPathModule` model (belongsTo CareerPath, ordered)
- [ ] `MenteeCareerProgress` model (belongsTo User + Module)
- [ ] `MenteeMentor` model (one active record per mentee)
- [ ] `Post` model
- [ ] `Comment` model (belongsTo Post + User)
- [ ] `Prize` model
- [ ] `Redemption` model
- [ ] `QuizResult` model
- [ ] Run `sequelize.sync({ alter: true })` in dev; plan migration files for production

### T1.2 — Seed file: interests taxonomy
- [ ] Create `src/seeds/interests.ts`
- [ ] Seed all 18 interests from the SPECS taxonomy

### T1.3 — Seed file: mock users (`src/seeds/mockUsers.ts`)
- [ ] Seed 5 mentors with credentials (from SPECS table), bios, and 5–7 interests each
- [ ] Seed 5 mentees with credentials, school, year level, and 5–7 interests each (status: ACTIVE for mock data)
- [ ] Seed 2 admin staff accounts
- [ ] Print all credentials to console on seed completion (dev convenience)
- [ ] Assign mock mentors to mock mentees (at least 3 mentees get a mentor assigned)

### T1.4 — Seed file: career paths
- [ ] Create `src/seeds/careerPaths.ts`
- [ ] Seed 5 career paths with 5 modules each:
  - AI Engineer (500 pts)
  - Quantum Computing Scientist (600 pts)
  - Automation Engineer (400 pts)
  - Cloud Developer (450 pts)
  - Machine Learning Engineer (550 pts)
- [ ] Each module has: title, description (~100 words), estimated_hours (2–8)
- [ ] Seed quiz question bank: 12 questions mapped to career path weights

### T1.5 — Seed file: prizes
- [ ] Create `src/seeds/prizes.ts`
- [ ] Seed all 10 prizes from the SPECS table (quantity: 5 each)

### T1.6 — Master seed runner
- [ ] Create `src/seeds/index.ts` — runs all seeds in dependency order
- [ ] Add `npm run seed` script to `package.json`
- [ ] Add `npm run seed:reset` (truncates all tables then re-seeds)

---

## Phase 2 — Backend API

### T2.1 — Auth endpoints
- [ ] `POST /api/auth/register` — public mentee registration (creates PENDING user)
- [ ] `POST /api/auth/login` — returns access + refresh tokens (reject PENDING/DECLINED)
- [ ] `POST /api/auth/refresh` — swap refresh token for new access token
- [ ] `POST /api/auth/logout` — invalidate refresh token
- [ ] `GET /api/auth/me` — return current user profile
- [ ] Auth middleware: `requireAuth`, `requireRole(...roles)`, `requireActive`

### T2.2 — User / Mentor endpoints
- [ ] `GET /api/mentors` — public; query params: `search`, `interests[]`, `page`, `limit`
- [ ] `GET /api/mentors/:id` — public mentor profile
- [ ] `GET /api/users/me/profile` — authenticated; full own profile
- [ ] `PATCH /api/users/me/profile` — update own profile (bio, interests, avatar)
- [ ] `POST /api/users/me/mentor` — assign/update mentee's mentor (mentee role only)
- [ ] `DELETE /api/users/me/mentor` — remove mentor assignment

### T2.3 — Career path endpoints
- [ ] `GET /api/career-paths` — list all paths (public)
- [ ] `GET /api/career-paths/:slug` — path detail with modules (public)
- [ ] `GET /api/career-paths/:slug/progress` — mentee's progress on path (auth: mentee)
- [ ] `POST /api/career-paths/:slug/modules/:moduleId/complete` — mark module done (auth: mentee)

### T2.4 — Quiz endpoints
- [ ] `GET /api/quiz/questions` — return question bank (auth: mentee)
- [ ] `POST /api/quiz/submit` — accept answers array; compute top career path match; save result; return recommendation
- [ ] `GET /api/quiz/my-result` — last quiz result for authenticated mentee

### T2.5 — Community post endpoints
- [ ] `GET /api/posts` — public list (page, limit)
- [ ] `GET /api/posts/:id` — public single post with comments
- [ ] `POST /api/posts` — create post (auth: any role)
- [ ] `DELETE /api/posts/:id` — delete own post or admin
- [ ] `POST /api/posts/:id/comments` — add comment (auth: any role)
- [ ] `DELETE /api/posts/:id/comments/:commentId` — delete own comment or admin

### T2.6 — Dashboard / stats endpoints
- [ ] `GET /api/dashboard/mentee` — auth: mentee; returns: points, mentor, active career path progress, platform stats, leaderboard
- [ ] `GET /api/dashboard/stats` — public aggregate: total mentees, mentors, completed paths

### T2.7 — Prize / shop endpoints
- [ ] `GET /api/prizes` — list all prizes (public)
- [ ] `POST /api/prizes/redeem/:prizeId` — redeem prize (auth: mentee); validates points + quantity
- [ ] `GET /api/prizes/my-redemptions` — mentee redemption history (auth: mentee)

### T2.8 — Admin endpoints
- [ ] `GET /api/admin/mentees` — list all mentees with status filter (auth: admin)
- [ ] `PATCH /api/admin/mentees/:id/approve` — approve mentee; trigger approval email
- [ ] `PATCH /api/admin/mentees/:id/decline` — decline mentee (body: reason); trigger decline email
- [ ] `GET /api/admin/prizes` — list all prizes with stock info (auth: admin)
- [ ] `POST /api/admin/prizes` — create prize with image upload (auth: admin)
- [ ] `PATCH /api/admin/prizes/:id` — update prize (auth: admin)
- [ ] `DELETE /api/admin/prizes/:id` — delete prize (auth: admin)

### T2.9 — Email service
- [ ] Create `src/utils/email.ts` — Nodemailer transport (reads SMTP config from env)
- [ ] Template: mentee approval email (HTML)
- [ ] Template: mentee decline email (HTML, includes reason)
- [ ] In local dev: SMTP points to MailHog (port 1025)

### T2.10 — File upload service
- [ ] Configure Multer middleware (`src/middleware/upload.ts`): 5 MB limit, JPEG/PNG/WebP only
- [ ] Local storage to `backend/uploads/` (served as static files at `/uploads/`)
- [ ] Abstract into `StorageService` with `upload(file)` → URL; swap implementation for S3 later

---

## Phase 3 — Frontend Pages & Components

### T3.1 — Shared components
- [ ] `Navbar` — logo, nav links, auth state (login/register or user menu with logout)
- [ ] `Avatar` — displays user photo; mentors get a verified shield badge overlay
- [ ] `InterestChip` — pill badge for a STEM interest
- [ ] `PointsBadge` — shows current points
- [ ] `ProgressBar` — labelled progress bar
- [ ] `PageSpinner` / `Skeleton` — loading states
- [ ] `Toast` / `Alert` — success/error feedback
- [ ] `Modal` — generic modal wrapper

### T3.2 — Auth pages
- [ ] `/register` — Mentee registration form (all F1 fields); shows success message on submit
- [ ] `/login` — Email + password; redirects by role after login
- [ ] `/pending` — "Your account is pending approval" page shown when login rejected due to PENDING status

### T3.3 — Public pages
- [ ] `/` — Landing page: hero, platform stats (F6 aggregate), CTA to register/login
- [ ] `/mentors` — Mentor search page (F2): search bar, interest filters, paginated cards
- [ ] `/mentors/:id` — Public mentor profile
- [ ] `/community` — Post list (F7)
- [ ] `/community/:id` — Post detail with comments

### T3.4 — Mentee pages (protected: role=MENTEE, status=ACTIVE)
- [ ] `/dashboard` — Mentee dashboard (F8):
  - [ ] Welcome card
  - [ ] Points balance + leaderboard (recharts BarChart or table)
  - [ ] Active career path progress card
  - [ ] Platform stats cards (total mentees, mentors, completed paths)
  - [ ] Quick-action buttons
- [ ] `/profile` — Own profile:
  - [ ] Edit bio, avatar upload, update interests
  - [ ] Current mentor card + "Change mentor" button → opens mentor search modal
  - [ ] Redemption history table
- [ ] `/career-paths` — List all 5 paths with progress indicators
- [ ] `/career-paths/:slug` — Path detail:
  - [ ] Modules list with checkboxes to mark complete
  - [ ] Progress bar
  - [ ] Completion celebration screen (confetti + points awarded)
- [ ] `/quiz` — Career quiz (F4):
  - [ ] Step-by-step question flow (one question per screen)
  - [ ] Progress indicator
  - [ ] Results screen with recommended path + CTA to start it
- [ ] `/shop` — Prize shop (F9): grid of prize cards with redeem button

### T3.5 — Admin pages (protected: role=ADMIN)
- [ ] `/admin/mentees` — Approval queue (F10):
  - [ ] Table: name, email, school, date, "Why a mentor?" expandable
  - [ ] Approve / Decline buttons; decline opens reason modal
  - [ ] Tabs: PENDING | ACTIVE | DECLINED
- [ ] `/admin/prizes` — Prize management (F11):
  - [ ] List with stock levels
  - [ ] Add prize form (image upload, name, points cost, quantity)
  - [ ] Edit / Delete actions

### T3.6 — Zustand stores
- [ ] `authStore` — user, tokens, login(), logout(), refreshToken()
- [ ] `uiStore` — global loading state, toast queue

### T3.7 — React Query hooks
- [ ] `useMentors(search, interests)` — paginated mentor search
- [ ] `useCareerPaths()` / `useCareerPath(slug)` / `useCareerPathProgress(slug)`
- [ ] `usePosts(page)` / `usePost(id)`
- [ ] `useDashboard()` — mentee dashboard data
- [ ] `usePrizes()` / `useMyRedemptions()`
- [ ] `useAdminMentees(status)` — admin approval list

---

## Phase 4 — Integration & Polish

### T4.1 — End-to-end wiring
- [ ] Verify registration → pending → admin approve → email → mentee login flow
- [ ] Verify mentor search → assign mentor → appears on mentee profile
- [ ] Verify quiz → career path recommendation → start path → mark modules → earn points
- [ ] Verify prize redemption deducts points and decrements stock
- [ ] Verify post creation and comment flow for all roles + unauthenticated read

### T4.2 — UI/UX polish
- [ ] Responsive layout (mobile-first; Tailwind breakpoints)
- [ ] Dark/light mode toggle (Tailwind `dark:` variant)
- [ ] Empty states for all lists (no mentors found, no posts yet, etc.)
- [ ] Form validation error messages (react-hook-form + zod)
- [ ] Loading skeletons on data-fetch pages
- [ ] Mentor verified badge: gold shield icon overlay on avatar (distinguishes from mentee)

### T4.3 — Security hardening
- [ ] Helmet middleware (Content-Security-Policy headers)
- [ ] Rate limiting: 20 req/min on `/api/auth/*`
- [ ] Input sanitisation on all text fields (strip HTML)
- [ ] Ensure no PENDING/DECLINED user can call protected routes
- [ ] Ensure mentees cannot call admin routes and vice versa

### T4.4 — README & local dev guide
- [ ] Root `README.md`:
  - Prerequisites (Docker, Node 20+)
  - `make dev` quick start
  - All mock credentials table
  - MailHog URL (localhost:8025)
  - API base URL (localhost:4000/api)
  - Frontend URL (localhost:3000)
- [ ] Document AWS deployment steps (high-level: ECR push, ECS task def, RDS, SES verify)

---

## Phase 5 — AWS Readiness (future)

### T5.1 — Infrastructure as Code stubs
- [ ] Create `infrastructure/` directory
- [ ] Add `infrastructure/README.md` describing planned AWS resources
- [ ] Add stub `infrastructure/ecs-task-definition.json`
- [ ] Add stub `infrastructure/cloudformation/` or note for CDK/Terraform migration

### T5.2 — CI/CD skeleton
- [ ] Add `.github/workflows/ci.yml`:
  - Lint + type-check frontend and backend
  - Run backend unit tests
  - Build Docker images
- [ ] Add `.github/workflows/deploy.yml` (placeholder, triggered on main push):
  - Push backend image to ECR
  - Update ECS service
  - Deploy frontend to S3/CloudFront

### T5.3 — S3 storage adapter
- [ ] Implement `StorageService.uploadToS3()` behind `USE_S3=true` env flag
- [ ] Backend serves local files when `USE_S3=false`

### T5.4 — SES email adapter
- [ ] Implement email transport swap: `USE_SES=true` → AWS SES via `@aws-sdk/client-ses`
- [ ] Ensure `AWS_REGION` and verified sender address configured via env

---

## Acceptance Criteria Summary

| # | Scenario | Pass condition |
|---|---|---|
| AC1 | Mentee registers | Account created as PENDING; login rejected |
| AC2 | Admin approves mentee | Status → ACTIVE; approval email received in MailHog |
| AC3 | Mentor search | Returns mentors matching search term or interest filter |
| AC4 | Assign mentor | Mentee profile shows assigned mentor; updating replaces previous |
| AC5 | Quiz completion | Recommended career path displayed; stored in DB |
| AC6 | Module completion | Progress bar advances; on last module points credited |
| AC7 | Prize redemption | Points deducted; prize stock decremented; history updated |
| AC8 | Community post | Visible to unauthenticated users; only auth users can comment |
| AC9 | Admin prize CRUD | Prize appears/updates/deletes in shop |
| AC10 | Mock seed | All 12 mock accounts accessible with documented credentials |
