# Favour Schools — Development Guide

## UI contributions

Before building UI, read [the shared UI guide](docs/ui-design-system.md) and inspect the existing common components. The Principal Dashboard and Student page are the visual references. Reuse the shared toolbar, tables and row drawers where appropriate, keep feature logic local, and use existing tokens instead of copying styles. Extend shared components for real needs and update the guide when patterns change. Coding agents should also follow [AGENTS.md](AGENTS.md).

## Repository layout

```text
client/   React + Vite + TypeScript web application
server/   Express + TypeScript API
```

## Requirements

- Node.js 20 or newer
- npm 10 or newer
- A Neon PostgreSQL development database

## First-time setup

Install the dependencies for each application:

```bash
npm install --prefix client
npm install --prefix server
```

Configure the API environment file without committing it:

```bash
cp server/.env.example server/.env
```

In `server/.env`, set:

- `DATABASE_URL` to Neon’s **pooled** connection string.
- `DIRECT_URL` to Neon’s **direct** connection string.

Do not commit `server/.env` or share either connection string.

## Start the applications

Run these in separate terminals from the repository root:

```bash
# Terminal 1: web application
npm run dev:client
```

```bash
# Terminal 2: API
npm run dev:server
```

Open the web application at `http://localhost:5173`.

Confirm that the API is running at `http://localhost:4000/api/v1/health`. It should return:

```json
{ "status": "ok" }
```

Interactive Scalar API documentation is available at `http://localhost:4000/api/docs`. The OpenAPI document is available at `http://localhost:4000/api/v1/openapi.json`.

## Checks

```bash
# Production builds
npm run build:client
npm run build:server

# Frontend linting
npm run lint --prefix client

# Existing frontend verification suite
npm run test:frontend

# API integration tests (Vitest + Supertest)
npm run test:api

# Browser E2E tests (Playwright)
npx playwright install chromium
npm run test:e2e

# Full local CI gate
npm run ci
```

GitHub Actions starts PostgreSQL 16 for the quality gate, applies Prisma migrations, and then runs `npm run ci`. The school-record API tests need that database on `localhost:5432`.


## Prisma workflow

```bash
# Regenerate Prisma's typed database client after schema changes
npm run prisma:generate --workspace=favour-schools-api

# Create and apply a development migration after changing server/prisma/schema.prisma
npm run prisma:migrate --workspace=favour-schools-api -- --name describe_the_change
```

## Database status

The API now persists identity, academic structure, students, guardians, staff operations, attendance, academics, finance, stores, communications, and audit records. The React client still reads most operational screens from local data until each screen is wired to these endpoints. Seeded development accounts use school code `FAVOUR` and password `FavourSchool!2026`.

Apply migrations for configured environments with:

```bash
npm run prisma:deploy --workspace=favour-schools-api
```

## Delivery roadmap

`PRODUCT.md` is the functional source of truth and `DESIGN.md` is the visual source of truth. This roadmap is the delivery tracker. Update a milestone's status and checklist in the same pull request that completes its acceptance criteria.

The current mock role-switcher visibility and the intended server authorization boundaries are documented in [docs/mock-role-access-reference.md](./docs/mock-role-access-reference.md).

### Milestone 0 — Project baseline — Complete

- [x] React prototype with representative school workflows and seed data.
- [x] Express service, environment validation, health endpoint, and OpenAPI UI.
- [x] Initial Prisma schema and migration for school records.
- [x] Frontend verification, API integration, browser E2E, and CI test foundations.

### Milestone 1 — Core school records — In progress

Goal: make school identity, users, academic structure, students, and guardians durable API-backed records.

Authentication decision: Milestone 1 serves internal school users only. A system administrator provisions staff accounts, assigns their roles, and issues a temporary password; users must change that password on first sign-in. Public registration and guardian/parent authentication are deferred to Milestone 5.

Access-control decision: the Principal (School Administrator) authorizes staff access, role changes, and removals; the System Administrator performs the technical execution: account provisioning, password resets, session revocation, security configuration, and audit-log administration. An emergency account disable may be initiated by the Principal, but only the System Administrator may restore access. Every approval and execution must be separately recorded in the audit log.

- [x] Add request authentication and an active-school context for implemented identity endpoints.
- [x] Enforce role-based authorization and school scoping on implemented identity endpoints.
- [x] Deliver the Principal-approval/System-Administrator-execution workflow for staff access.
- [x] Add Zod request validation and consistent API error responses for implemented identity endpoints.
- [x] Write audit events for role and student-record changes.
- [x] Deliver CRUD APIs for academic years, terms, sections, and classes.
- [x] Deliver searchable student and guardian directory APIs.
- [ ] Replace the frontend student directory's mock-data reads and writes with the API.
- [x] Add seeded development data plus database-backed API integration tests for permissions, scoping, and auditing.

### Milestone 2 — Academics and staff — In progress

- [x] Attendance, curriculum delivery, marks, awards, staff tasks, duty reports, and referrals APIs.
- [x] Teacher, class-teacher, academic-officer, and head-teacher workflow permissions on those APIs.
- [ ] Replace the matching frontend screens with the live APIs.
- [ ] Report-card generation from published marksheets.

### Milestone 3 — Finance and accounting — In progress

- [x] Fee structures, invoices, payments, concessions, expenses, ledger accounts, journals, and trial balance APIs.
- [ ] Cashbook, income statement, balance sheet, and receivable/payable views.
- [x] Balanced double-entry posting for payments, approved concessions, and approved expenses.

### Milestone 4 — Procurement and inventory — In progress

- [x] Uniform stock and sales, cash handovers, food logs, and general-store issues.
- [x] Supplier records and the purchase-order workflow.
- [x] Stock movement rules tied to physical verification.

### Milestone 5 — Documents, communications, and parent access — In progress

- [ ] Secure document vault backed by object storage.
- [x] Targeted SMS, email, and in-app announcement records, with server-side SMS dispatch when credentials are configured.
- [ ] Parent portal for child records, attendance, marks, report cards, balances, receipts, and notices.

### Milestone 6 — Release readiness — Planned

- [ ] Complete unit, API integration, browser E2E, accessibility, responsive, security, and data-integrity coverage.
- [ ] Staging and production separation, backups, monitoring, deployment, and operational runbooks.

## Current ports

| Service | URL |
| --- | --- |
| Web application | `http://localhost:5173` |
| Express API | `http://localhost:4000` |
| API health check | `http://localhost:4000/api/v1/health` |
