# Database schema — milestone 1

The schema now covers identity, academic structure, students, staff operations, attendance, academics, finance, stores, communications, and audit history. Object-storage document binaries and parent authentication remain later work.

## Core entities

- `School`: tenant boundary and institutional settings.
- `User` and `UserRoleGrant`: staff/parent identities and assignable roles.
- `AcademicYear`, `Term`, `SchoolSection`, `ClassRoom`: academic structure.
- `Student`, `Guardian`, `StudentGuardian`: enrolment and guardian relationships.
- `AuditLog`: immutable audit history for sensitive operations.

## Important constraints

- A student's admission number is unique within its school.
- A user's email is unique within its school.
- A user cannot hold the same role twice.
- Classes are unique within an academic year.
- Every query and mutation must be scoped to one school.

The executable source of truth is `server/prisma/schema.prisma`.
