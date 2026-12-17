# Sweety – Blood Glucose Tracker

A small web app where a person with diabetes records up to 4 blood glucose readings a day
(Morning fasting, After breakfast, After lunch, After dinner) and views daily, month-to-date and
previous-month reports.

**Stack:** Node.js + Express API · PostgreSQL (`pg`, plain SQL) (Docker) · React (Vite) · JWT auth · bcrypt hashing 

## Features
- Sign up / log in. Passwords are hashed with bcrypt (`bcryptjs`); every query is filtered by the logged-in user.
- Add, view, edit and delete readings with the five validation rules (messages exactly as in the brief).
- Reports (highest, lowest, average to 1 decimal, count, friendly empty state): daily (with each reading and slot), month-to-date, previous month.
- Bonus included: pagination on `GET /api/readings`, `docker-compose.yml` for PostgreSQL, React Testing Library tests for the reading form.

## Requirements
Node.js 20+ and PostgreSQL 14+ (or Docker). The whole project uses ES modules (`import`/`export`), with no CommonJS.

## Setup

```bash
# 1. Install dependencies
cd server && npm install
cd ../client && npm install

# 2. Database – option A: Docker (from the repo root)
docker compose up -d            # creates db/user/password "sweety"
#    option B: your own PostgreSQL – create an empty database, then put its URL in server/.env

# 3. Environment variables
cp server/.env.example server/.env      # then edit JWT_SECRET (and DATABASE_URL if not using Docker)
cp client/.env.example client/.env      # optional; can stay empty in development

# 4. Create tables and demo data
cd server
npm run migrate                 # creates the users and readings tables (safe to re-run)
npm run seed                    # demo user + ~45 days of sample readings (safe to re-run)
```

**Demo login (Use this login to see the already preset data i.e a demo user with sample reading)**: **demo@sweety.app** | **Demo@1234**

## Run

```bash
cd server && npm run dev        # API on http://localhost:4000
cd client && npm run dev        # App on http://localhost:5173 (proxies /api to the API)
```

## Tests

```bash
cd server && npm test           # unit tests: validation rules, date ranges, statistics (no database needed)
cd client && npm test           # React Testing Library tests for the reading form
```

## Demo
Loom video link: https://www.loom.com/share/93fa2faa18124dab9aa9fc086d5c7078


## Notes

### Assumptions
- **Dates are plain `YYYY-MM-DD` strings** (PostgreSQL `DATE`), so time zones can never move a reading to another day. "Today" is the server's local date.
- **"Previous month"** means the whole calendar month before the month of the selected date (selected 15 Oct → 1–30 Sep; selected in January → previous December).
- **Reports for a future date** are rejected with "Date cannot be in the future." The date picker also stops at today.
- **Validation order:** format rules first (value, date, slot), then "already have a reading for this slot", then "max 4 per day". Because there are exactly 4 slots, the duplicate-slot message fires first in practice; the 4-per-day check is kept as an explicit safeguard. A database `UNIQUE (user_id, reading_date, slot)` constraint also guards against two simultaneous requests.
- **Editing** applies the same rules, ignoring the reading being edited (so you can keep its slot or just change its value).
- A value like `"120"` is accepted as a number; `120.5` is rejected as it is not a whole number.
- **Colour hints** in the UI (below 70 amber, 70–180 green, above 180 red) are only a visual aid using commonly quoted ranges, not medical advice. The brief did not specify this.
- `bcryptjs` (pure JavaScript bcrypt) is used instead of native `bcrypt` to avoid build problems on different machines; the hashes are the same bcrypt format.
- The JWT is kept in `localStorage` for simplicity.

### What I would improve with more time
- API integration tests (Supertest against a test database) for the conflict rules and per-user isolation.
- Store the token in an httpOnly cookie, add rate limiting on login, and password reset.
- Use database migrations (e.g. node-pg-migrate) instead of one `schema.sql`.
- Charts of the month (Recharts), pagination controls in the UI, and the other bonus items (Redis caching, BullMQ reminders, doctor role).
- Per-user time zone, and a Dockerfile so the whole app starts with one command.
