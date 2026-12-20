# Architecture

## System boundary

The client is a React application. It communicates only with the Express API; the browser must never connect directly to PostgreSQL.

```text
React client → Express API → Prisma → Neon PostgreSQL
                         ↘ object storage (later: documents and evidence)
```

## Application boundaries

- `client/`: user interface, routing, and API client code.
- `server/`: authentication, authorization, validation, business workflows, audit logs, and database access.
- `server/prisma/`: schema and migrations.
- `docs/`: durable technical decisions and team conventions.

## Data integrity

The API is the authority for all permissions and state transitions. The client may display data but must not determine whether a user can approve a purchase order, post a payment, or read a student record.

## Environments

- Development: Neon development database with non-production data.
- Staging: separate Neon branch before release.
- Production: separate Neon project/branch and restricted credentials.
