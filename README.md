# ClinicFlow — README

## One-line summary

ClinicFlow is a lightweight queue + triage prototype for rural clinics: quick patient tokening, simple triage, queue board for patients and staff, and minimal admin tools. Built with NestJS + TypeORM (Postgres) backend and React frontend.

---

## Why this project

Selected to tackle **Problem 1: The Waiting Room Crisis** — it delivers high impact with a small, well-scoped surface area: gives patients visibility, reduces unknown wait-times, and helps staff manage load without large behavior change.

---

## Tech stack

* Backend: NestJS + TypeORM
* Database: PostgreSQL
* Frontend: React (create-react-app or Vite) + Tailwind CSS
* Containerization: Docker + docker-compose
* Tests: Jest (backend) + React Testing Library (frontend)
* CI: GitHub Actions (tests on PRs, build and deploy on merge)

---

## Quickstart (one command)

```bash
# from repo root
docker-compose up --build -d
# then visit http://localhost:3000 (frontend) and http://localhost:4000 (api)
```

## Docker Deployment

### Run Locally

```bash
# 1. Copy env
cp .env.example .env

# 2. Start app
docker-compose up --build

Environment variables are read from `.env` files in `./backend` and `./frontend` — a minimal `.env.example` is provided.

```
---

## What I included in this repo (files created for the prototype)

* `docker-compose.yml` (services: backend, frontend, postgres)
* `backend/Dockerfile`, `backend/.env.example` and `backend/README.md`
* `frontend/Dockerfile`, `frontend/.env.example` and `frontend/README.md`
* `README.md` (this file)
* `design.md` — short design doc outline (problem choice, architecture, future roadmap)

> Note: The code scaffolding (NestJS app, React app) is not yet included in this commit — I can generate a minimal scaffold next.

---

## Architecture (short)

* Single Postgres instance stores patients, tokens, triage entries, staff users, and audit logs.
* Backend exposes a small REST API (stateless) behind which business rules live: token creation, token claim/serve, triage update, queue snapshot.
* Frontend contains two interfaces:

  * **Staff dashboard**: create tokens (quick form), mark next patient, triage input, call patient, transfer token.
  * **Public queue board**: read-only board showing next N tokens and estimated wait / current status. Suitable for a TV or simple tablet in the waiting area.
* Deploys together via docker-compose for easy local demo; production would use container registry and orchestration (ECS/GKE) and a CDN for frontend.

---

## Minimal API surface (for the prototype)

* `POST /api/tokens` — create token; body: `{ name?, language?, needAssistance?, priority? }`
* `GET /api/queue` — snapshot of current queue (ordered by priority then created_at)
* `POST /api/queue/:tokenId/call` — mark token as called (records timestamp)
* `POST /api/queue/:tokenId/serve` — mark token as served/closed
* `PATCH /api/queue/:tokenId` — update triage/notes
* `GET /api/stats` — basic metrics for dashboard

---

## UX & Accessibility considerations

* Minimal, large-touch targets for staff kiosks.
* Large, clear typography and token numbers for public board.
* Keyboard-first controls for low-power devices and accessibility.
* Language support via i18n files — default to local language(s) and simple pictograms for low-literacy patients.

---

## Tests

* Backend: unit tests for services + integration tests using a test postgres container or sqlite in-memory (TypeORM options included).
* Frontend: smoke tests for main UI flows (create token, call token, view queue)

Run tests (once scaffolded):

```bash
# backend
cd backend && npm test
# frontend
cd frontend && npm test
```

---

## CI/CD and Project Management integration (outline)

* GitHub Actions workflow provided to:

  * Run tests on every PR
  * Build Docker images and push to registry on merge to `main`
  * Deploy to staging automatically
  * Use GitHub issue creation action to auto-create a ticket when opening a PR; PR labels updated by a small workflow that watches issue/PR events

Project management: GitHub Projects v2 (or Linear). PR template includes a link to the created ticket.
