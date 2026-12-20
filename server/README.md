# Favour Schools API

TypeScript Express API backed by Prisma and PostgreSQL.

## First-time setup

1. Copy `.env.example` to `.env`.
2. Set `DATABASE_URL` and `DIRECT_URL`.
3. Run `npm install` in this directory.
4. Run `npx prisma migrate deploy` and `npx prisma db seed`.
5. Run `npm run dev`.

Health check: `GET /api/v1/health`

Interactive Scalar docs: `http://localhost:4000/api/docs`

OpenAPI JSON: `http://localhost:4000/api/v1/openapi.json`

## Seeded development accounts

School code: `FAVOUR`

Password: `FavourSchool!2026`

- `principal@favour.school`
- `admin@favour.school`
- `head@favour.school`
- `academic@favour.school`
- `teacher@favour.school`
- `bursar@favour.school`
- `procurement@favour.school`
- `store@favour.school`

Do not commit `.env` or database connection strings.
