# Favour Pre & Primary School — Complete System Architecture, Governance & Operational Specification

---

## 1. Executive Summary & Core Architectural Tenets

**Favour Schools Management System** is a mission-critical, enterprise school operating system built specifically for Tanzanian and East African schools running Pre-Primary, Primary, and Secondary divisions.

The architecture is governed by five foundational operational pillars:
1. **Separation of Duties & Dual-Control Gates:** High-risk actions (admissions, marks publication, fee concessions, procurement approvals, stock adjustments, transaction reversals) strictly forbid single-party execution. Self-approval is rejected at both API and UI layers (`SELF_APPROVAL_FORBIDDEN`).
2. **Immutable Audit Trails:** Every mutation (create, edit, approve, reject, execute, reverse, adjust) captures timestamp, authenticated actor ID, role, IP/UserAgent, before-and-after state, and justification notes.
3. **Movement-Based State Models:** Inventory and financial records do not allow arbitrary quantity/balance overwrites; every change requires a signed movement or journal voucher.
4. **Historical Continuity & Period Immutability:** Closed academic terms and financial accounting years are locked. Prior terms remain read-only and require high-privilege supervisory unlocking.
5. **Role-Scoped Data Ownership:** Teachers can only access and record attendance/marks for their assigned classes and subjects; parents are cryptographically restricted to their verified children.

---

## 2. System Architecture & Monorepo Layout

```mermaid
flowchart TD
    subgraph Client["Frontend Architecture (Vite 8 + React 19 + TypeScript)"]
        UI["Design System: Toolbar, Register, DetailDrawer, FormLayout"]
        AuthContext["AuthContext: Session User + Active Role Switcher"]
        DataContext["DataContext: 600+ Reactive Domain Entities"]
        Router["Deep-Linking Custom Router (/academics/..., /finance/...)"]
    end

    subgraph Security["Enterprise Governance & Security Layer"]
        Gate["AuthGate (Session Validation & Required Password Rotation)"]
        RBAC["Role-Based Middleware (10 Standardized School Roles)"]
        Audit["AuditLogger (Actor, Action, Entity, Diff, Timestamp)"]
    end

    subgraph Backend["API & Database Layer (Express 4 + Prisma + PostgreSQL)"]
        API["REST API Routes (/api/v1/*)"]
        Prisma["Prisma ORM (Schema Migrations & Transaction Blocks)"]
        DB[("Neon Serverless PostgreSQL Database")]
    end

    UI --> Router
    Router --> AuthContext
    Router --> DataContext
    DataContext -.->|Cookie / Bearer Token| Gate
    Gate --> RBAC
    RBAC --> API
    API --> Audit
    API --> Prisma
    Prisma --> DB
```

---

## 3. Comprehensive Domain Specifications

---

### Module 1: Student Management & Admission Lifecycle

#### 1.1 Multi-Stage Admission Pipeline

```mermaid
flowchart LR
    A["1. Application Submitted\n(Applicant & Guardian Details)"] --> B["2. Admission Officer Review\n(Document Verification)"]
    B --> C["3. Principal Approval\n(Approval / Rejection)"]
    C --> D["4. System Profile & Number Generation\n(e.g. FPS-2026-0142)"]
    D --> E["5. Placement & Enrollment\n(Division, Class, Academic Year)"]
```

1. **Application Submission:** Captures child birth certificate, previous school name, transfer letter/leaving certificate, medical history/immunization records, and special needs.
2. **Duplicate Prevention Engine:** Pre-submission check verifies:
   - Full name + Date of Birth + Primary Guardian Phone Number.
   - Flagged if matching candidate exists in active or archived register.
3. **Sequential Admission Number Generation:** Formatted as `FPS-{YEAR}-{DIV}-{SEQUENCE}` (e.g. `FPS-2026-PRI-0089`), auto-incremented atomically inside a database transaction lock.
4. **Multi-Guardian Data Model:**
   - Primary Guardian (Father/Mother/Legal Guardian with billing and emergency rights).
   - Secondary Guardian (Authorized pickup, emergency escalation).
   - Relationship type, residential address, verified National ID / Passport, and primary contact mobile.
5. **Student Status States & Transitions:**
   - `Active`: Normal enrolled pupil attending classes.
   - `Transferred`: Transferred to another institution with destination school and leaving date recorded.
   - `Graduated`: Completed terminal grade (e.g., Standard 7 / Form 4).
   - `Suspended`: Temporarily excluded following disciplinary review with return date.
   - `Withdrawn`: Formally deregistered by guardian request or school board.
6. **Controlled Archival & Withdrawal:**
   - De-registration or permanent archiving requires a formal request from the Class Teacher/Registrar and explicit sign-off by the Principal.

---

### Module 2: Academic Governance, Syllabus & Assessment

#### 2.1 Academic Structure Configuration
- Configurable **Academic Years** (e.g., 2026) and **Terms** (Term 1, Term 2, Term 3).
- **Subject-Teacher Allocation:** Teachers cannot enter marks for a subject or class unless explicitly assigned in the academic timetable master register.

#### 2.2 Marks Entry, Verification & Correction Workflow

```mermaid
sequenceDiagram
    autonumber
    actor T as Subject Teacher
    actor AO as Academic Officer
    actor P as Principal / Head Teacher
    actor Par as Parents / Portal
    
    T->>T: Enters Marks & Saves as 'Draft'
    T->>AO: Submits Marks Sheet for Verification
    AO->>AO: Audits Marksheet Against Rubric & Grading Scale
    alt Discrepancy Found
        AO-->>T: Rejects with Moderation Feedback
    else Verified
        AO->>P: Recommends for Publication
        P->>P: Authorizes Official Release
        P->>Par: Terminal Report Cards Generated & Published
    end
```

1. **Draft vs. Submitted:** Teachers can incrementally save marks in `Draft` mode. Once satisfied, they click `Submit for Verification`. The marksheet becomes read-only for the teacher.
2. **Configurable Grading Scales:**
   - *Primary Division (Standard 1–7):*
     - A (81–100%): Outstanding / Bora Sana
     - B (61–80%): Very Good / Vizuri Sana
     - C (41–60%): Good / Wastani
     - D (21–40%): Satisfactory / Dhaifu
     - F (0–20%): Fail / Feli
3. **Post-Approval Mark Correction Protocol:**
   - Once published, marks are locked.
   - Any adjustment requires a **Correction Request Ticket** specifying:
     - Student ID, subject, original mark, corrected mark.
     - Justification (e.g. "Recalculation of Section II question 4").
     - Head Teacher / Principal digital countersignature.
     - Complete entry written to the `AuditLog`.
4. **Student Promotion & Repetition Engine:**
   - End-of-year terminal board calculates annual weighted averages.
   - Promotes student to next grade (e.g. Standard 4 → Standard 5) or triggers formal repetition workflow with guardian notification.

---

### Module 3: Student Attendance & Pupil Welfare

#### 3.1 Operational Attendance Grid
- **Class-Scoped Access:** Class teachers can only mark attendance for their specific assigned streams (e.g. Standard 4 Blue). Other teachers have view-only access.
- **Granular Daily Statuses:**
  - `Present`: On-time arrival.
  - `Late Arrival`: Arrival time timestamped (e.g. 08:24 AM) with reasons noted.
  - `Excused Absence`: Authorized medical note or guardian leave request.
  - `Unexcused Absence`: Triggers automated SMS reminder to registered guardian by 09:30 AM.
  - `Early Departure`: Requires authorized gate pass signed by Class Teacher and Gate Security.

#### 3.2 Specialized Attendance & Welfare Tracking
- **Boarding Dormitory Roll Call:** Separate evening (20:30) and morning (06:00) dormitory check by resident matron/patron.
- **Medical Clinic Incidents:** Sick bay admission, symptoms, temperature/vital signs, medications administered, and parent contact logs.
- **Student Welfare & Disciplinary Referrals:**
  - Teacher raises referral ticket (academic distress, psychosocial support, behavioral infraction).
  - Assigned to School Counselor or Head Teacher.
  - Case progression: `Pending` → `Investigation` → `Parent Conference` → `Resolved` with confidential access controls.

---

### Module 4: Financial Operations & Fee Management

#### 4.1 Fee Structure & Student Invoicing
- Multi-dimensional fee schedules configured by Academic Year, Division (Pre-Primary, Primary, Secondary), and Class.
- Automatically generates student invoices with core components:
  - Base Tuition Fee.
  - Mandatory Boarding or Transport Fee (route-specific).
  - Graduation Contribution (applicable terminal years only).
  - Uniform Package / Books.

#### 4.2 Payment Processing & Strict Receipts
- Every incoming payment requires:
  1. Student Admission Number & verified student name.
  2. Transaction Reference Number (Bank slip number, M-Pesa/Airtel Money transaction ID).
  3. Exact amount in TZS.
  4. Payment channel & date/time.
  5. Receiving Cashier / Bursar user ID.
  6. Cryptographic sequential receipt voucher.
- **No Decimals:** All financial reporting renders clean full exact integer amounts (e.g. `TZS 14,800,000`).

#### 4.3 Reconciliation & Dual-Control Concessions

```mermaid
flowchart TD
    subgraph Concession["Fee Concession Approval Flow"]
        FO["1. Finance Officer Submits Concession Proposal\n(Student, Amount, Category, Rationale)"]
        Check{"Self-Approval Check\n(Actor !== Approver)"}
        P["2. Principal Review & Approval"]
        Update["3. Automated Ledger Adjustment\n(Discounts Applied & Audited)"]
        
        FO --> Check
        Check -->|Valid| P
        Check -->|Forbidden| Err["Reject 403: SELF_APPROVAL_FORBIDDEN"]
        P --> Update
    end
```

- **Reversal Safeguards:** Payment reversals cannot be executed by the receiving cashier. Reversals require written justification and approval by the School Principal.
- **Bank Statement Reconciliation:** Upload of electronic bank statements (CRDB / NMB) matching bank credits against recorded receipts. Unallocated bank transfers are quarantined for investigation.

---

### Module 5: Procurement Lifecycle & Supplier Management

#### 5.1 8-Stage Procurement Workflow

| Stage | Action | Responsible Role | Key Deliverables & Controls |
| :---: | :--- | :--- | :--- |
| **1** | **Purchase Requisition** | Department Head / Teacher | Requisition form with item specifications, quantities, and operational justification. |
| **2** | **Procurement Review** | Procurement Officer | Checks existing stores inventory, confirms budget line availability. |
| **3** | **Executive Approval** | Principal | Evaluates spend necessity; approves, rejects, or requests adjustments. |
| **4** | **Supplier Sourcing** | Procurement Officer | Collects comparative quotations (min. 3 for large purchases) and selects approved vendor. |
| **5** | **Purchase Order (PO)** | Procurement Officer | Generates formal sequential PO voucher with agreed pricing and delivery terms. |
| **6** | **Goods Receiving (GRN)** | Storekeeper | Physical inspection of incoming delivery; generates Goods Received Note. Supports partial deliveries. |
| **7** | **Quality Verification** | Requesting Department | Verifies specification match, operational condition, and flags any damaged goods. |
| **8** | **Invoice & Payment** | Bursar / Finance | 3-way match (PO + GRN + Supplier Invoice) before executing payment disbursement. |

---

### Module 6: Inventory Movement & Daily Cash Handover

#### 6.1 Movement-Based Stock Ledger
Arbitrary stock quantity editing is disabled. All stock balances are derived strictly from signed movement transactions:

$$\text{Current Stock} = \sum \text{Goods Received} - \sum \text{Internal Issues} - \sum \text{Sales} + \sum \text{Inspected Returns} - \sum \text{Authorized Damaged Write-offs}$$

1. **Size-Segmented Uniform Inventory:** Categorized across sizes (`XS`, `S`, `M`, `L`, `XL`, `Universal`) with minimum re-order thresholds.
2. **Kitchen Daily Food Log:** Logs daily meal consumption against kitchen stores (Maize flour, rice, beans, cooking oil) tracking bags received, bags cooked, and physical balance.
3. **Stationery & General Stores:** Departmental store issue vouchers with signature of the receiving teacher.
4. **Physical Stocktaking & Adjustment:** Periodic stock counts. Variances require an authorized Stock Adjustment Voucher approved by the Principal.

#### 6.2 Uniform Sales & Daily Cash Handover Protocol

```mermaid
sequenceDiagram
    autonumber
    actor S as Storekeeper
    actor B as Finance Officer (Bursar)
    actor Aud as Audit System
    
    S->>S: Records Uniform Sale & Issues Item
    S->>S: Generates Official Sales Receipt & Collects Cash
    S->>S: End of Day: Generates Cash Handover Voucher
    S->>B: Presents Physical Cash & System Handover Voucher
    B->>B: Counts Physical Currency & Verifies System Total
    alt Amounts Match
        B->>Aud: Signs & Endorses Handover Voucher
        B->>B: Posts Inflow to Safe Treasury Cashbook
    else Variance / Discrepancy Found
        B->>Aud: Flags Discrepancy (Shortfall/Surplus) & Escalates to Principal
    end
```

---

### Module 7: Staff Management & Duty Accountability

- **Comprehensive Staff Records:** Personal credentials, academic qualifications, employment contracts, teaching licenses, and assigned departments.
- **Leave Application Engine:** Staff submit sick, annual, or compassionate leave; verified by Head Teacher and approved by Principal.
- **Master Duty Roster & Reports:** Weekly rotating teacher on duty roster. Daily Duty Reports capture morning gate check, assembly remarks, cleanliness audit, meals supervision, and end-of-day sign-off.
- **Supervisory Task Workflow:**
  - Tasks assigned by Head Teacher/Principal with priorities (`High`, `Medium`, `Low`) and strict deadlines.
  - Staff submits work evidence (attachments, completion notes).
  - Supervisor endorses or returns for correction.
- **Objective Merit & Points Adjustments:** Points adjustments for teachers require predefined criteria and mandatory justification remarks.

---

### Module 8: Guardian Portal & Parent Communication

- **Multi-Child Guardian Linking:** Guardians with multiple children (e.g. Standard 2 and Standard 6) switch between children with a single click.
- **Role-Based Privacy Boundary:** 
  - Guardians view academic progress, attendance percentage, fee statements, and announcements.
  - Sensitive internal behavioral flags and confidential medical records are strictly protected.
- **Parent-Teacher Engagement:** Digital appointment scheduling for parent-teacher conferences and academic consultation days.

---

## 4. Cross-Cutting System Governance Rules

| Rule | Expected System Behavior |
| :--- | :--- |
| **No Unauthorized Deletion** | Financial transactions, student profiles, and submitted marks cannot be deleted; voiding or deactivating requires audit notes and authorization. |
| **Dual-Control Gate** | Operations involving payments, concessions, marks publication, and admissions require separate initiator and approver actors. |
| **Deterministic Audit Trails** | All mutations log `actorUserId`, `schoolId`, `entityType`, `entityId`, `action`, `previousState`, and `newState`. |
| **Duplicate Prevention** | Database unique constraints and pre-validation prevent duplicate student registrations, receipt numbers, and invoice items. |
| **Period Immutability** | Closing an academic term or financial month locks all subsidiary ledgers from accidental edits. |
| **Full Digit Display** | Currency totals render full exact figures (e.g., `TZS 26,400,000`) rather than truncated decimals. |

---

## 5. Implementation Roadmap & Operational Priorities

```text
Phase 1: Critical Core Controls (Sprint 1–2)
├── Priority 1: Formal Student Admission Pipeline & Unique Auto-Numbering
├── Priority 2: Multi-Stage Academic Marks Verification & Locked Grade Publication
└── Priority 3: Class-Scoped Attendance & Absence Alert Notifications

Phase 2: Financial & Supply Chain Assurance (Sprint 3–4)
├── Priority 4: Fee Billing, Installment Invoices & Concession Authorization
├── Priority 5: 8-Stage Procurement Workflow with 3-Way Matching
└── Priority 6: Movement-Based Inventory & Storekeeper-Bursar Cash Handover

Phase 3: Operational Excellence & Community (Sprint 5–6)
├── Priority 7: Complete Staff Operations, Leave Workflows & Duty Supervision
├── Priority 8: Multi-Child Parent Portal & Appointment Bookings
└── Priority 9: Advanced Audit Analytics, Executive Reporting & Period Closing
```
