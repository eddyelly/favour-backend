# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **School Leadership & Administrators:** Principal (Dr. Grace Mrema), Head Teacher (Sr. Mary Chale), and System Administrator (David Kimani) requiring high-level operational KPIs, duty report endorsements, task assignments, and institutional controls.
- **Academic Staff:** Subject Teachers and Class Teachers (Sarah Mwangi, Tr. Grace Kavishe) managing class attendance, continuous assessment marks, lesson plans, study materials, student welfare notes, and daily duty reports.
- **Academic Officer:** James Otieno tracking curriculum delivery milestones, topic delays, marksheet validation, exam rankings, and transparent academic awards.
- **Finance & Bursar:** Aloyce Temba managing student billing, official printable receipt issuance, double-entry General Ledger (Cashbook, Trial Balance, P&L, Balance Sheet), and operating expenses.
- **Stores & Procurement Officers:** Rashid Juma (Procurement) and Neema Bakari (Storekeeper) managing uniform inventory by size, uniform sales with formal cash handover reconciliation, food provisions daily logs, general store requisitions, and end-to-end purchase orders (Request → Approve → Order → Receive → Verify → Payment Recorded).
- **Parents & Guardians:** Mama Brian Kiprop and other guardians viewing child profiles, attendance rate, progressive exam marks, printable official report cards, fee balances, and school notices.

## Product Purpose

A unified, multi-division school management workstation for Favour Pre and Primary School (and Secondary division) that enables administrative efficiency, academic rigor, transparent financial accountability, and store inventory control across all campus operations without friction.

## Positioning

Unlike bloated enterprise ERPs or fragmented single-purpose school apps, Favour School Management provides an integrated, multi-role operational workstation tailored for the East African / Tanzanian school operating environment (Pre-Primary, Primary, and Secondary divisions; TZS currency; CRDB bank integrations; NECTA readiness; transport & boarding logistics; double-entry accounting) with consumer-grade clarity and instant role switching.

## Operating Context

- Fast-paced school campus with varied user technical proficiency across desktop and mobile devices.
- Multi-division setup (Pre-Primary: Baby Class to Pre-Unit; Primary: Standard 1 to 7; Secondary: Form 1 to 4).
- Daily operational rhythms: morning assemblies, daily duty inspections, classroom assessments, term exam sessions, cash and bank fee collections, physical uniform sales, and supplier delivery verifications.

## Capabilities and Constraints

- **Multi-Role Workstation:** 10 discrete user roles with instant switching and role-tailored dashboards.
- **Division Scoping:** Pre-Primary, Primary, Secondary, and All-School consolidated views.
- **Student Management:** Central directory, verified document vault, academic records, and conditional transport/boarding logistics display.
- **Finance & Accounting:** Double-entry journal entries, balanced trial balance, cashbook, P&L, balance sheet, fee invoicing, and printable official receipts.
- **Store & Inventory:** Uniforms categorized by size with low-stock warnings, physical cash handover reconciliation with bursar, daily perishable food logs, and general supplies issue logs.
- **Procurement:** 6-stage purchase order lifecycle (Request → Approve → Order → Receive → Verify → Payment Recorded).
- **Academic Delivery:** Curriculum syllabus progress tracking, continuous assessment marks entry, automatic grade assignments, printable student report cards, and transparent honor roll calculation notes.
- **Communications:** Multi-channel announcements (SMS, Email, In-App) targeted by role, class, transport status, or fee arrears.
- **Integrity Requirement:** Preserve full data models, reactive state, and pass the 23-point automated verification suite (`test-system.mjs`).

## Brand Commitments

- **Institution:** Favour Pre and Primary School (with Secondary wing).
- **Motto:** "Nurturing Creativity for Success".
- **Visual Assets:** Crest badge logo (`/favour-logo.png`).
- **Tone:** Authoritative, inspiring, highly structured, trustworthy, and welcoming to educators, bursars, and families.

## Evidence on Hand

- Complete interactive React 19 application with mock seed data in `src/data/initialData.ts`.
- Verified 23-assertion test harness in `test-system.mjs`.
- Official school logo asset at `public/favour-logo.png`.
- Full sample datasets for students, fees, ledger entries, purchase orders, food logs, uniform inventory, and staff tasks.

## Product Principles

1. **Operational Density with Extreme Legibility:** Data-rich administrative screens must be scannable, structured, and pleasant to read over long working hours.
2. **Role Clarity:** Each campus role sees exactly the tools, metrics, and actions pertinent to their daily duty without clutter.
3. **Institutional Dignity:** Design that reflects educational excellence, financial trustworthiness, and professional pride.
4. **Immediate Tactile Feedback:** Every financial transaction, status update, mark submission, and document upload gives crisp, unambiguous confirmation.
5. **Zero Functional Regression:** Structural aesthetic improvements must never break existing data contracts, workflows, or validation rules.

## Accessibility & Inclusion

- High contrast text hierarchies for varying screen qualities and ambient school office lighting.
- Tabular figures (`tabular-nums`) and clean alignments for monetary amounts, grades, and inventory quantities.
- Responsive accessibility for quick mobile checks by teachers on duty or parents at home.
