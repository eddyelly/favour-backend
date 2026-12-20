# Backend

The API is TypeScript on Express, with Prisma and PostgreSQL.

## Runtime

- Base URL: `/api/v1`
- Auth: HTTP-only session cookie `favour_school_session`, or `Authorization: Bearer <token>`
- Docs: Scalar at `/api/docs`
- OpenAPI: `/api/v1/openapi.json`

## Modules

| Area | Prefix | Notes |
| --- | --- | --- |
| Authentication | `/auth` | Login, logout, current user, password change |
| Users | `/users` | List, update, disable, restore, reset password, revoke sessions |
| Staff access | `/staff-access-requests` | Principal approval, system-admin execution |
| School | `/school` | Active school profile |
| Structure | `/academic-years`, `/terms`, `/sections`, `/classes`, `/subjects`, `/teacher-assignments` | Academic calendar and teaching allocation |
| Students | `/students`, `/guardians`, `/admissions` | Directory, guardians, transport, boarding, documents, activities |
| Staff | `/staff` | Profiles, tasks, duty reports, referrals, points, materials |
| Attendance | `/attendance` | Daily class attendance upsert |
| Academics | `/academics` | Curriculum, lesson plans, exam templates, marksheets, awards |
| Finance | `/finance` | Fee structures, invoices, payments, concessions, expenses, journals, trial balance |
| Stores | `/stores` | Suppliers, stock, movements, purchase orders, sales, handovers, food logs |
| Communications | `/messages`, `/notifications` | Outbound messages and in-app notifications |
| Audit | `/audit-logs` | Immutable school audit history |

## Rules

- Every query is scoped to the signed-in `schoolId`.
- Request bodies are validated with Zod.
- Workflow actions use dedicated POST routes rather than free status patches.
- Money is stored as integer TZS.
- Receipt, invoice, admission, and purchase-order numbers come from school sequence counters.
- Stock changes go through movement records.
