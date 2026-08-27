# Spark Task Tracker

A small task tracker for the Spark Tutoring operations team: create, assign,
prioritise, and complete the day-to-day work of coordinating tutors, families,
and lessons.

![Spark Task Tracker](docs/screenshot.png)

**Stack:** Django 5 + Django REST Framework backend, React + TypeScript (Vite)
frontend, SQLite by default with an optional Postgres via Docker Compose.

## Quickstart

### Backend (Django, port 8000)

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows — on macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate       # also seeds 4 team members and 9 example tasks
python manage.py runserver
```

### Frontend (Vite, port 5173)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 — the dev server talks to the API at
http://localhost:8000 (override with a `VITE_API_URL` env var if needed).

### Optional: Postgres instead of SQLite

```bash
docker compose up -d
# then run the backend with:
#   DATABASE_URL=postgres://tasktracker:tasktracker@localhost:5432/tasktracker
python manage.py migrate && python manage.py runserver
```

### Tests

```bash
cd backend
python -m pytest
```

## API

| Method | Endpoint            | Description |
| ------ | ------------------- | ----------- |
| GET    | `/api/team-members/` | List team members |
| GET    | `/api/tasks/`        | List tasks, newest first. Query params: `search` (title/description), `status` (`complete`\|`incomplete`), `assignee` (id), `priority` (`low`\|`medium`\|`high`) — all combinable |
| POST   | `/api/tasks/`        | Create a task (`title` required, max 200 chars) |
| PATCH  | `/api/tasks/{id}/`   | Edit any field, including toggling `is_complete` |
| DELETE | `/api/tasks/{id}/`   | Delete a task |

Validation errors return `400` with per-field messages; unknown ids return `404`.

## Decisions and trade-offs

- **Django + DRF + React** mirrors Spark's own stack, so the code is directly
  reviewable in the terms the team works in every day.
- **No auth.** Out of scope for the brief; in production I'd add Django session
  auth (DRF `SessionAuthentication` + login-required permissions) before this
  went anywhere near real operational data — table stakes for a company working
  with children's records.
- **SQLite by default, Postgres optional.** Zero-setup for reviewers, but every
  query runs through the ORM with no SQLite-specific code, and the included
  `docker-compose.yml` + `DATABASE_URL` switch proves it runs on Postgres —
  which is what production would use.
- **Seed data is tutoring-ops flavoured** (tutor matching, safeguarding
  records, parent comms) so the app demos as a tool Spark's ops team could
  actually recognise — and it's deliberately free of any student or family
  names. Seeding happens in a data migration, so `migrate` alone gives a
  working demo.
- **Hand-rolled query-param filtering** (~15 lines) instead of django-filter:
  one fewer dependency for four straightforward params.
- **With more time:** pagination (the list endpoint returns everything today),
  session auth and per-role views (e.g. "my tasks" for each coordinator),
  optimistic updates across all mutations, and CI running the test suite on
  every push.

## Project layout

```
backend/    Django project "tasktracker" + app "tasks" (models, API, tests)
frontend/   Vite + React + TypeScript single-page app
```
