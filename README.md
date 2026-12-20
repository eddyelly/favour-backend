# Favour schools— School Management System

For installation, commands, environment configuration, and the current backend status, see [DEVELOPMENT.md](./DEVELOPMENT.md).

> **A Beautiful, Extremely Simple, Icon-First School Management System.**  
> Designed with **SIMPLICITY as Priority #1** so school administrators, teachers, academic officers, finance officers, procurement staff, storekeepers, and parents can use it with zero prior training.

---

## 1. Design Philosophy & Visual Language

- **Icon-First Navigation:** Giant recognizable line icons enclosed in rounded, soft pastel cards with bold, clear text labels underneath.
- **Consumer-Grade Aesthetics:** Warm off-white background (`#fcfbf9`) with gentle pastel accents:
  - **Soft Lavender:** Procurement & Curriculum
  - **Blush Pink:** Daily Duty Reports & Expenses
  - **Mint Green:** Academic Progress & Available Stock
  - **Sky Blue:** Staff & Communications
  - **Warm Cream:** Fees & Honors
- **Sensible Defaults & Guided Forms:** Forms guide the user step-by-step with smart defaults, avoiding duplicate data entry.
- **Instant Tactile Feedback:** Clear confirmation toasts, alerts, and badges for status (Cleared, Pending, Overdue, Low Stock).
- **Persistent Header:** 1-click **Home** button, breadcrumbs, search shortcut (`Ctrl+K`), notifications bell, and an **instant Role Switcher**.

---

## 2. Supported Roles (10 Configured User Roles)

Users see tailored dashboards based on their active role, with backend/client combined permission support:

1. **System Administrator:** Technical settings, user accounts, audit logs, and JSON database backup export.
2. **School Administrator (Principal):** Consolidated operations overview with clickable KPIs (Enrollment, Attendance, Fee Collections, Curriculum Completion, Low Stock, Pending Approvals).
3. **Teacher:** My assigned classes & subjects, study materials upload, assigned administrative tasks, candidate student referrals, and daily duty reports.
4. **Class Teacher:** Dedicated view for the assigned class (Grade 4 Blue) with quick attendance toggle (Present/Absent), progressive marks, student welfare, and 1-click parent fee reminders.
5. **Academic Officer:** Curriculum syllabus delivery tracking (% completed, delayed topics with reasons), continuous assessment marksheets, grading, and academic awards.
6. **Head Teacher:** School-wide academic oversight, daily duty report endorsements, staff tasks, and student welfare.
7. **Finance Officer (Bursar):** Student fee invoicing, receipt generation, operating expense logs, and double-entry General Ledger (Cashbook, Trial Balance, P&L, Balance Sheet).
8. **Procurement Officer:** Purchase orders workflow (**Request → Approve → Order → Receive → Verify → Record Payment**) with supplier invoices.
9. **Storekeeper:** Uniform inventory categorized by size (XS to XL), low-stock alerts, uniform sales, formal cash handover reconciliation, food logs, and general stores.
10. **Parent / Guardian:** Child profile, attendance rate, progressive exam marks, printable official term report card, fee statement with verified receipts, and school notices.

---

## 3. Core Modules & Key Features

### 🎓 Student Management
- **Central Student Directory:** Search by name, admission number, class, or guardian phone.
- **Conditional Transport & Boarding Display:**
  - *Transport:* Displays assigned route, bus number, and transport fee.
  - *Boarding:* Displays dormitory name, bed/cubicle number, matron contact, and boarding fee.
  - *Neither:* Clearly displays "Day Scholar (Self Transport)". Irrelevant fields are hidden.
- **Verified Document Vault:** Upload, download, and delete birth certificates, admission agreements, and immunization forms. Displays an amber alert banner when required documents are missing (e.g. Amina Bakari).
- **Academic Progress:** Subject-by-subject assessment scores, term average, and teacher remarks.
- **Extracurricular Gallery:** Sports day medals, science fair projects, and photo consent indicators.

### 💰 Finance & Double-Entry Accounting
- **Student Fees & Billing:** Real-time calculation of total billed, approved discounts, amount paid, and outstanding balance.
- **Official Printable Receipts:** Generated with unique receipt numbers, school crest, and detailed breakdown.
- **Fee Concessions / Discounts:** Approval workflow requiring mandatory reason (e.g. Sibling Scholarship) and approving authority.
- **Double-Entry General Ledger:** Balanced debits and credits for all revenue and expense transactions.
- **Books of Accounts:**
  - **Cashbook:** Opening cash/bank, cash in, cash out, and running closing balance.
  - **General Ledger:** Chronological double-entry journal logs.
  - **Trial Balance:** Mathematical equilibrium verification (Debits = Credits).
  - **Income Statement (P&L):** Net operating surplus calculation.
  - **Balance Sheet:** Statement of financial position (Assets = Liabilities + Equity).
  - **Accounts Receivable & Payable:** Drill-down lists of debtors and creditors.

### 📦 Procurement & Stock Management
- **Uniform Inventory by Size:** Track shirts, skirts, trousers, shorts, ties, regular socks, primary socks, and sweaters across XS, S, M, L, XL with automatic low-stock alerts.
- **Uniform Sales & Controlled Cash Reconciliation:** Issuing uniforms decrements stock, records payments, and flags cash sales for formal handover to the Bursar with dual confirmation.
- **Purchase Orders Sequence:** Requisition → Approval → Order → Receive → Physical Verification → Payment. Real inventory increments only upon physical verification.
- **Perishable Food Provisions:** Daily logs tracking opening stock, received today, issued today, spoiled/wasted, and closing stock for grains, rice, beans, milk, and cooking oil.
- **General Store:** Controlled issuance of stationery, chalk, chart papers, and cleaning supplies with mandatory recipient, purpose, and authorization.

### 📚 Academic Management & Curriculum
- **Curriculum Delivery Tracking:** Tracks syllabus coverage by subject, class, and teacher. Highlights delayed topics with required delay justification and teacher intervention plans.
- **Examinations & Marksheets:** Marks entry table with automatic grading (A: 81-100, B: 65-80, C: 50-64, D: 35-49, F: <35) and teacher remarks.
- **Printable Student Report Cards:** Includes subject marks, term average, class ranking position, attendance rate, class teacher comments, and principal endorsement.
- **Transparent Academic Awards:** Honors Best Student Overall, Best in Subject, and Best in Grade, explaining eligibility rules, assessment weights, and tie-breaking methodology.

### 👩‍🏫 Teacher & Staff Workflows
- **Staff Directory & Qualifications:** Employee profiles, assigned classes, subjects, and shared curriculum teaching materials (worksheets, notes, study guides).
- **Staff Tasks & Performance:** Delegation of administrative duties with deadlines, priority badges, deliverable file attachments, and supervisor review.
- **Performance Points Audit:** Awarding or deducting points with mandatory audit justification and category.
- **Student Referral Program:** Teachers refer candidate students; points and incentives are awarded automatically upon official verification and enrollment.
- **Daily Duty Report:** Dedicated guided form for the teacher on duty covering morning assembly, classroom lessons, attendance, kitchen food quality, received deliveries, incidents, actions taken, and supervisor review.

### 📢 Central Communications Hub
- **Multi-Channel Dispatch:** Send SMS, Email circulars, and In-App announcements.
- **Audience Targeting:** Filter recipients by All Parents, Specific Class, Fee Defaulters, Transport Students, or All Staff.
- **Message Templates:** Pre-configured templates for Fee Reminders, Term Break Notices, PTA Conferences, and Exam Schedules.
- **Pre-Dispatch Preview:** Displays exact count of target recipients before sending.

---

## 4. Technology Stack

- **Frontend Framework:** React 19 + TypeScript + Vite
- **Styling & Design System:** Tailwind CSS v4 + Lucide React Line Icons
- **Persistence:** Express API with Prisma and PostgreSQL. The React client still uses local data until each screen is wired to the API.
- **Print Utility:** CSS `@media print` support for receipts and report cards

---

## 5. Getting Started

### Prerequisites
- Node.js (v18+) and npm

### Running Locally
```bash
# Install dependencies
npm install

# Start the frontend (terminal 1)
npm run dev:client

# Start the API (terminal 2)
npm run dev:server

# Open the frontend in your browser
http://localhost:5173/

# Open Scalar API documentation
http://localhost:4000/api/docs
```

### Production Build
```bash
# Build the frontend and API
npm run build:client
npm run build:server

# Preview the frontend
npm run preview --workspace=favour-schools-client
```

### Running Automated Audit Tests
```bash
node client/tests/verification/test-system.mjs
```
*(Runs 23 automated assertions covering data integrity, roles, conditional fields, double-entry accounting, and workflows).*
