# Mock role-access reference

This document records what the current frontend role switcher exposes. It is the implementation reference for future server authorization. It is **not** proof that a feature is currently API-backed or that its mock UI enforces the permissions below.

## Status legend

- **Mock UI:** currently visible through the frontend role switcher and backed by seed/local data.
- **Live API:** currently enforced by the Express API and Neon database.
- **Planned:** must be implemented with server-side authorization before it is treated as real access.

## Cross-cutting rules

- Every real query and mutation is scoped to one `schoolId`.
- Roles are additive; a person may receive more than one role.
- The API, not the frontend menu, is the authority for access decisions.
- Account, role, password, session, student-record, approval, and financial changes require audit events.
- Parent access is a separate future model linked to verified guardian/student relationships.

## Role matrix

| Role | Current mock UI access | Intended authorization boundary | Current live API access |
| --- | --- | --- | --- |
| System Administrator | Dashboard, Students, Staff, Messages; system dashboard includes users, audit logs, diagnostics, backup, and reset-demo controls. | Technical operations: accounts, roles, sessions, password resets, audit administration, backups, security settings. Executes approved staff access. Does not gain finance or academic approval rights merely by being technical admin. | Authentication; staff list/reset; submit/list/execute staff-access requests. |
| School Administrator / Principal | Dashboard, Students, Staff, Duty Reports, Curriculum, Exams, Awards, Fees, Ledger, Expenses, Uniforms, Food Log, General Store, Purchase Orders, Messages. | Whole-school oversight and operational approval. Authorizes staff access, role changes, and removals; cannot manage passwords, sessions, or technical settings. | Authentication; submit/list and approve/reject staff-access requests. |
| Head Teacher | Dashboard, Students, Staff, Tasks and Referrals, Duty Reports, Curriculum, Exams, Awards, Messages. | Academic/staff oversight; duty-report endorsement, staff-task supervision, welfare review, academic review. No finance posting or technical account control. | Authentication only. |
| Academic Officer | Dashboard, Students, Duty Reports, Curriculum, Exams, Awards. | Curriculum delivery, marks validation, rankings, report-card readiness, and awards. No payments, stock, or user administration. | Authentication only. |
| Teacher | Dashboard, Students, Duty Reports, Tasks and Referrals, Curriculum. | Assigned classes/subjects only: attendance, materials, marks drafts, duty reports, and student referrals. No final approval of marks or financial records. | Authentication only. |
| Class Teacher | Dashboard, Students, Duty Reports, Curriculum, Exams, Messages. | Own class only: roster, attendance, welfare notes, marks entry, parent reminders, and class reports. No other-class access by default. | Authentication only. |
| Finance Officer / Bursar | Dashboard, Fees, Ledger, Expenses, Students, Uniforms, Messages. | Invoicing, payments, receipts, concessions workflow, expenses, journals, accounting reports, and cash handover reconciliation. No user administration or procurement approval. | Authentication only. |
| Procurement Officer | Dashboard, Purchase Orders, Uniforms, Food Log, General Store. | Requisitions, suppliers, ordering, receiving coordination, and purchase-order workflow. Cannot record payment or self-approve a request. | Authentication only. |
| Storekeeper | Dashboard, Uniforms, Food Log, General Store, Purchase Orders. | Stock counts, uniform issues/sales, food logs, general-store issues, and physical verification. Cannot approve procurement or record payment. | Authentication only. |
| Parent / Guardian | Parent dashboard only. | Records for linked child/children only: attendance, marks, report cards, fee balances/receipts, and notices. No internal school operations. | Not implemented; deferred to Milestone 5. |

## Required separation of duties

| Workflow | Initiate | Approve/authorize | Execute/post |
| --- | --- | --- | --- |
| Staff access | Principal or System Administrator may submit request | Principal | System Administrator |
| Staff password/session recovery | System Administrator | N/A; audit required | System Administrator |
| Purchase order | Procurement Officer | Principal or designated approver | Procurement receives; Storekeeper physically verifies; Finance records payment |
| Uniform cash handover | Storekeeper | Bursar confirms | Storekeeper hands over; Finance records reconciliation |
| Fee concession | Finance Officer proposes | Principal/designated authority | Finance Officer applies approved concession |
| Marks and report-card release | Teacher/Class Teacher enters | Academic Officer/Head Teacher validates | Authorized academic role releases |

## Implementation checklist for each live module

Before replacing a mock module with live data, define and test:

1. Which roles can list, view, create, edit, approve, post, void, and export.
2. The record scope: school, division, class, assigned subject, own child, or assigned task.
3. Required approval state transitions and prohibited self-approval paths.
4. Validation, audit events, and API error responses.
5. API integration tests for allowed and forbidden roles, plus browser E2E coverage for the primary workflow.
