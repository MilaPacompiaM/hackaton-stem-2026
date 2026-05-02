# STEMentor — STEM Mentorship Platform

A full-stack web application connecting Australian high-school students with verified STEM professionals.

---

## Quick Start (Docker — recommended)

**Prerequisites:** Docker Desktop, Docker Compose v2

```bash
# 1. Clone / enter the project
cd hackaton-stem

# 2. Copy env file (already done, defaults work for local dev)
cp .env.example .env

# 3. Start everything
make dev
# or: docker compose up --build

# 4. In a separate terminal, seed the database
make seed
# or: docker compose exec backend npx ts-node src/seeds/index.ts
```

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:4000/api |
| API health | http://localhost:4000/health |
| MailHog (email UI) | http://localhost:8025 |

---

## Quick Start (Local — without Docker)

**Prerequisites:** Node.js 20+, PostgreSQL 15, MailHog (optional)

```bash
# 1. Install dependencies
make local-install

# 2. Start PostgreSQL locally and create database
createdb stemdb

# 3. Edit .env to point to your local Postgres
# DB_HOST=localhost, DB_USER=your_user, etc.

# 4. Start backend
make local-backend    # runs on :4000

# 5. Start frontend (new terminal)
make local-frontend   # runs on :3000

# 6. Seed database
cd backend && npm run seed
```

---

## Mock Credentials

### Mentors (all use password: `Mentor@1234`)

| Name | Email | Specialisation |
|---|---|---|
| Dr. Sarah Chen | sarah.chen@stemplatform.dev | AI / Machine Learning |
| Dr. Aisha Patel | aisha.patel@stemplatform.dev | Quantum Computing |
| Dr. Maria Santos | maria.santos@stemplatform.dev | Cloud / DevOps |
| Dr. Priya Nair | priya.nair@stemplatform.dev | Biomedical Engineering |
| Dr. James Wright | james.wright@stemplatform.dev | Automation / Robotics |

### Mentees (all use password: `Mentee@1234`)

| Name | Email | School |
|---|---|---|
| Emma Thompson | emma.thompson@student.dev | Sydney High School |
| Liam Nguyen | liam.nguyen@student.dev | Melbourne Grammar |
| Olivia Kowalski | olivia.kowalski@student.dev | Brisbane State High |
| Noah Williams | noah.williams@student.dev | Perth Modern School |
| Chloe Abdi | chloe.abdi@student.dev | Adelaide High School |

### Admin Staff (password: `Admin@1234`)

| Name | Email |
|---|---|
| Alex Morgan | alex.morgan@admin.stemplatform.dev |
| Jordan Lee | jordan.lee@admin.stemplatform.dev |

---

## Features

| Feature | Who |
|---|---|
| Browse mentors & community posts | Everyone (no login required) |
| Register as a student | Public form → pending approval |
| Admin: approve / decline registrations | Admin Staff |
| Find & assign a mentor | Mentees |
| Career path quiz (12 questions) | Mentees |
| Complete career path modules → earn points | Mentees |
| Redeem points for prizes | Mentees |
| View dashboard with progress + leaderboard | Mentees |
| Create community posts & comments | Logged-in users |
| Manage prize catalogue | Admin Staff |

---

## Architecture

```
frontend/     React + Vite + TypeScript → served from port 3000
backend/      Node.js + Express + TypeScript → API on port 4000
postgres/     PostgreSQL 15 (Docker) → port 5432
mailhog/      MailHog SMTP server → port 1025, UI on 8025
```

### AWS deployment (future)

| Local | AWS |
|---|---|
| Vite dev server | S3 + CloudFront |
| Express (Docker) | ECS Fargate or Lambda + API Gateway |
| PostgreSQL (Docker) | RDS PostgreSQL |
| MailHog | Amazon SES |
| Local uploads/ | S3 bucket |
| .env file | Secrets Manager / Parameter Store |

Set `USE_SES=true` and `USE_S3=true` in env to activate AWS adapters.

---

## Project Structure

```
hackaton-stem/
├── docker-compose.yml
├── .env.example
├── Makefile
├── README.md
├── SPECS.md          ← full product specifications
├── TASKS.md          ← implementation task checklist
├── backend/
│   ├── Dockerfile.dev
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts
│       ├── config/        env.ts, database.ts
│       ├── models/        13 Sequelize models
│       ├── routes/        10 route files (with inline controllers)
│       ├── middleware/    auth.ts, upload.ts
│       ├── services/      email.ts
│       └── seeds/         interests, users, career paths, prizes, posts
└── frontend/
    ├── Dockerfile.dev
    ├── package.json
    ├── vite.config.ts
    └── src/
        ├── App.tsx
        ├── api/           client.ts (Axios + interceptors)
        ├── store/         authStore.ts, uiStore.ts
        ├── layouts/       PublicLayout, MenteeLayout, AdminLayout
        ├── components/    Navbar, Avatar, Modal, Toast, etc.
        └── pages/         Landing, Login, Register, Dashboard, Quiz, Shop, Admin, etc.
```

---

## Useful Commands

```bash
make dev           # start all services with Docker
make seed          # seed the database
make reset-db      # truncate all tables and re-seed
make stop          # stop all Docker services
make logs          # tail logs from all services
make shell-backend # sh into backend container
make shell-db      # psql into postgres container
```

---

## Email Testing

All emails (account approval, decline) are captured by MailHog in local development.
Open http://localhost:8025 to view them.

In production, set `USE_SES=true` and configure AWS SES credentials + verified sender.
