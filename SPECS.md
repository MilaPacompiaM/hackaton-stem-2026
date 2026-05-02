# STEM Mentorship Platform — Specifications

## Overview

A web platform connecting Australian high-school students (mentees) with verified STEM professionals (mentors), featuring career path exploration, community posts, a gamified points system, and an admin approval workflow.

---

## User Roles

### 1. Mentor
- Verified professional with a distinctive badge/icon on their profile thumbnail.
- Has a bio/description and up to 7 STEM interests.
- Can be searched by mentees based on description and interests.
- **Mock data:** 5 mentors initialised at seed time (4 women, 1 man).

### 2. Mentee
- Australian high-school student.
- Registers via a public form; account is **inactive** until approved by Admin Staff.
- Has up to 7 STEM interests.
- Can be assigned exactly 1 mentor at a time (updatable from their profile).
- Earns points when completing career paths.
- Can redeem points for prizes.
- **Mock data:** 5 mentees initialised at seed time.

### 3. Admin Staff
- System administrators who approve/decline mentee registrations.
- Manage the prize catalogue.
- **Mock data:** 2 admin staff accounts initialised at seed time.

---

## Mock Accounts (seed file: `backend/src/seeds/mockUsers.ts`)

### Mentors

| Name | Email | Password | Gender |
|---|---|---|---|
| Dr. Sarah Chen | sarah.chen@stemplatform.dev | Mentor@1234 | Female |
| Dr. Aisha Patel | aisha.patel@stemplatform.dev | Mentor@1234 | Female |
| Dr. Maria Santos | maria.santos@stemplatform.dev | Mentor@1234 | Female |
| Dr. Priya Nair | priya.nair@stemplatform.dev | Mentor@1234 | Female |
| Dr. James Wright | james.wright@stemplatform.dev | Mentor@1234 | Male |

### Mentees

| Name | Email | Password | School |
|---|---|---|---|
| Emma Thompson | emma.thompson@student.dev | Mentee@1234 | Sydney High School |
| Liam Nguyen | liam.nguyen@student.dev | Mentee@1234 | Melbourne Grammar |
| Olivia Kowalski | olivia.kowalski@student.dev | Mentee@1234 | Brisbane State High |
| Noah Williams | noah.williams@student.dev | Mentee@1234 | Perth Modern School |
| Chloe Abdi | chloe.abdi@student.dev | Mentee@1234 | Adelaide High School |

### Admin Staff

| Name | Email | Password |
|---|---|---|
| Alex Morgan | alex.morgan@admin.stemplatform.dev | Admin@1234 |
| Jordan Lee | jordan.lee@admin.stemplatform.dev | Admin@1234 |

---

## STEM Interests (shared taxonomy)

The following interests are available to both mentors and mentees (pick up to 7):

- Artificial Intelligence
- Robotics
- Quantum Computing
- Data Science
- Cybersecurity
- Biomedical Engineering
- Space & Astronomy
- Environmental Science
- Mathematics
- Chemistry
- Physics
- Software Engineering
- Cloud Computing
- Machine Learning
- Nanotechnology
- Genetics & Biotechnology
- Electrical Engineering
- Game Development

---

## Features

### F1 — Mentee Registration (public)
- Public form fields: full name, email, password, school name, year level, STEM interests (multi-select, up to 7), "Why do you want a mentor?" (textarea).
- On submit: account created with status `PENDING`.
- Admin Staff must approve before the mentee can log in.
- On approval: automated email sent to mentee (AWS SES in production; MailHog locally).

### F2 — Mentor Search
- Available to logged-in mentees.
- Full-text search against mentor name, bio, and interests.
- Filter by one or more STEM interests.
- Results show mentor card: photo thumbnail (with verified badge), name, interests chips, short bio excerpt.

### F3 — Mentee Profile & Mentor Assignment
- Mentee can view their own profile.
- "Find a mentor" section shows search (F2); selecting a mentor sets or updates their assigned mentor (replaces previous assignment).
- Current mentor card is shown prominently in the profile.

### F4 — Career Path Quiz & Assignment
- Short quiz (10–15 questions) covering: favourite school subjects, hobbies, personality traits, preferred work style, problem-solving approach.
- On completion the system maps answers to one of the 5 career paths and presents the recommendation with a full description.
- Mentee can accept the recommendation or browse all paths manually.

### F5 — Career Paths (database-driven)
Each career path record contains: title, slug, description, icon, list of skills, list of learning modules (title + description + estimated hours), total points awarded on completion.

| Path | Points on Completion |
|---|---|
| AI Engineer | 500 |
| Quantum Computing Scientist | 600 |
| Automation Engineer | 400 |
| Cloud Developer | 450 |
| Machine Learning Engineer | 550 |

Each path has at least 5 learning modules seeded in the DB.

### F6 — Career Path Progress
- Mentee can mark individual modules as complete.
- Progress bar shown on the career path detail page and on the dashboard.
- When all modules in a path are completed, points are credited and a congratulatory screen is shown.

### F7 — Community Posts
- Any authenticated user (mentor, mentee, admin) can create a post (title, body, optional image).
- Posts are visible to **non-registered users** (public read).
- Registered users can comment on posts.
- Non-registered users can read comments but not post them.
- Posts are listed newest-first with author avatar, name (with role badge), and comment count.

### F8 — Mentee Dashboard
- Welcome card with name, points balance, and current mentor.
- Career path progress card (active path + % complete).
- Points & ranking section: leaderboard of all mentees sorted by points.
- Platform statistics: total mentees registered, total mentors, total career paths completed (platform-wide).
- Quick-access buttons: Find a Mentor, Take Career Quiz, Community Posts, Prize Shop.

### F9 — Points & Prize Shop
- Mentee earns points on completing a career path (see F5).
- Prize shop lists all available prizes: image, name, points cost, remaining quantity.
- Mentee can redeem a prize if they have enough points and quantity > 0.
- On redemption: points deducted, quantity decremented, redemption recorded with timestamp.
- Redemption history visible on mentee profile.

### F10 — Admin: Mentee Approval
- Table listing all PENDING mentees (name, email, school, registration date, "Why a mentor?" text).
- Approve / Decline actions per row.
- On approval: account status → ACTIVE, email sent to mentee.
- On decline: account status → DECLINED (mentee is notified by email with a reason field).

### F11 — Admin: Prize Management
- CRUD interface for prizes: image upload, name, points cost, available quantity.
- List shows all prizes with stock levels.
- **Seeded prizes (quantity: 5 each):**

| Prize | Points Cost |
|---|---|
| Local ice-cream voucher | 10 |
| Cinema ticket | 25 |
| Bookstore gift card ($10) | 30 |
| Science kit | 50 |
| Museum day pass | 40 |
| Online course coupon | 60 |
| Stationery pack | 15 |
| STEM magazine subscription (1 month) | 35 |
| Tech sticker pack | 10 |
| Escape room ticket | 70 |

---

## Technical Architecture

### Local Development Stack

```
frontend/         React + Vite + TypeScript (port 3000)
backend/          Node.js + Express + TypeScript (port 4000)
  └─ src/
      ├─ routes/
      ├─ controllers/
      ├─ services/
      ├─ models/        Sequelize ORM models (PostgreSQL)
      ├─ middleware/     auth (JWT), role guards
      ├─ seeds/         mock users, career paths, prizes
      └─ utils/         email (SES adapter / MailHog)
postgres/         PostgreSQL 15 (port 5432)
mailhog/          MailHog SMTP UI (port 8025)
```

All services orchestrated via **Docker Compose** for local development.

### AWS-Aligned Architecture (future deployment)

| Component | Local | AWS |
|---|---|---|
| Frontend | Vite dev server | S3 + CloudFront |
| Backend API | Express (Docker) | ECS Fargate or Lambda (behind API Gateway) |
| Database | PostgreSQL (Docker) | RDS PostgreSQL |
| Auth | JWT (local secret) | Amazon Cognito (or keep JWT + Secrets Manager) |
| Email | MailHog | Amazon SES |
| File Storage | Local `uploads/` directory | S3 bucket |
| Secrets | `.env` file | AWS Secrets Manager / Parameter Store |
| Container Registry | Local Docker | Amazon ECR |

### Authentication
- JWT-based (access token + refresh token).
- Tokens stored in httpOnly cookies.
- Role embedded in token payload: `MENTOR | MENTEE | ADMIN`.
- Route-level middleware enforces role requirements.
- Mentees with status `PENDING` or `DECLINED` cannot log in.

### Database Schema (key tables)
- `users` — id, name, email, password_hash, role, status, avatar_url, bio, created_at
- `interests` — id, name (taxonomy)
- `user_interests` — user_id, interest_id
- `career_paths` — id, title, slug, description, icon_url, points_reward
- `career_path_modules` — id, career_path_id, title, description, estimated_hours, order
- `mentee_career_progress` — mentee_id, module_id, completed_at
- `mentee_mentor` — mentee_id, mentor_id, assigned_at
- `posts` — id, author_id, title, body, image_url, created_at
- `comments` — id, post_id, author_id, body, created_at
- `prizes` — id, name, image_url, points_cost, quantity
- `redemptions` — id, mentee_id, prize_id, points_spent, redeemed_at
- `quiz_results` — id, mentee_id, career_path_id, answers_json, created_at

### File Structure
```
hackaton-stem/
├── docker-compose.yml
├── .env.example
├── SPECS.md
├── TASKS.md
├── frontend/
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── pages/
│       ├── components/
│       ├── hooks/
│       ├── api/           axios client
│       └── store/         Zustand or React Context
└── backend/
    ├── package.json
    ├── tsconfig.json
    └── src/
        ├── index.ts
        ├── config/
        ├── routes/
        ├── controllers/
        ├── services/
        ├── models/
        ├── middleware/
        ├── seeds/
        └── utils/
```

---

## Non-Functional Requirements
- All API endpoints return JSON with a consistent `{ success, data, error }` envelope.
- Passwords stored as bcrypt hashes (rounds: 12).
- File uploads limited to 5 MB; accepted types: JPEG, PNG, WebP.
- API rate-limiting on auth endpoints (20 req/min per IP).
- CORS configured to allow only the frontend origin.
- Environment-specific config loaded from `.env` (never committed).
