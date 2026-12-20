---
name: Favour Schools Unified Management Workstation
description: High-density East African Commercial Bursar & School Registry Terminal
colors:
  primary: "#090d16"
  primary-hover: "#1e293b"
  accent-emerald: "#047857"
  accent-gold: "#b45309"
  surface-base: "#f8fafc"
  surface-card: "#ffffff"
  surface-contrast: "#090d16"
  text-primary: "#090d16"
  text-secondary: "#334155"
  text-muted: "#64748b"
  border-subtle: "#e2e8f0"
  border-strong: "#cbd5e1"
  status-success: "#059669"
  status-warning: "#d97706"
  status-danger: "#e11d48"
  status-info: "#0284c7"
typography:
  display:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "clamp(2rem, 3.5vw, 2.75rem)"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.035em"
  title-1:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 2.5vw, 2rem)"
    fontWeight: 800
    lineHeight: 1.18
    letterSpacing: "-0.03em"
  title-2:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "clamp(1.2rem, 2vw, 1.5rem)"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.025em"
  title-3:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 700
    lineHeight: 1.35
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "-0.005em"
  metric:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.025em"
rounded:
  sm: "6px"
  md: "10px"
  lg: "12px"
  xl: "16px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#ffffff"
    rounded: "{rounded.lg}"
    padding: "8px 16px"
  card-workstation:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.xl}"
    padding: "20px"
---

## Overview

The Favour Schools Unified Management Workstation embodies the dignified, authoritative design language of an East African Commercial Bursar & School Registry Terminal. Rejecting both juvenile pastel bubbles and generic grey enterprise SaaS templates, this system prioritizes extreme operational legibility, dense structured tabular grids, razor-sharp numerical alignments, and calm institutional pride.

## Colors

- **Shell & Masthead (`#090d16` / `#0f172a`):** Deep midnight slate-navy creating a high-contrast executive header and commanding anchor.
- **Institutional Accents:**
  - **Forest Emerald (`#047857` / `#059669`):** Represents academic completion, positive balances, cleared fees, and regular attendance.
  - **Gold Ochre (`#b45309` / `#d97706`):** School crest authority, honor roll excellence, and academic awards.
- **Surfaces & Grounds:**
  - **Base Canvas (`#f8fafc`):** Crisp alabaster canvas providing gentle eye comfort over long working hours.
  - **Cards & Data Tables (`#ffffff`):** Pure white modular containers with hairline borders (`#e2e8f0`).
- **Status Indicators:**
  - Success: `#059669`
  - Warning: `#d97706`
  - Critical / Overdue: `#e11d48`
  - Informational: `#0284c7`

## Typography

- **Primary Typeface:** `Plus Jakarta Sans` for headers, structural UI labels, actions, and body content.
- **Tabular Figures & Currency:** `JetBrains Mono` for monetary amounts (TZS), student admission numbers (`FPS-PRE-2026-001`), receipt numbers (`REC-2026-1044`), percentages, and quantities.
- **Rhythm & Scale:**
  - Display / Hero: 800 weight, clamp(2rem, 3.5vw, 2.75rem), -0.035em tracking.
  - Page Titles (Title-1): 800 weight, clamp(1.5rem, 2.5vw, 2rem), -0.03em tracking.
  - Section Headings (Title-2): 700 weight, clamp(1.2rem, 2vw, 1.5rem), -0.025em tracking.
  - Card Titles (Title-3): 700 weight, 1.0625rem, -0.02em tracking.
  - Body Text: 400 weight, 0.875rem (14px), 1.55 line height.
  - Microcopy / Overlines: 700 weight, 0.6875rem, uppercase tracking.

## Layout

- **Persistent Institutional Command Header (Navbar):** Fixed top masthead with official school crest, division switcher, global search command (`Ctrl+K`), live notifications bell, and discrete 10-role switcher.
- **Breadcrumb Navigation:** High-contrast wayfinding showing current active module and entity.
- **Division Scoping:** Seamless filtering between Pre-Primary (Early Childhood Wing), Primary Wing, Secondary Wing, and Consolidated All-School operations.
- **Grid Systems:** Responsive 2/3/4 column grids with unified gap metrics (`gap-3.5` to `gap-5`).

## Elevation & Depth

- **Tonal Layering & Hairline Borders:** Replaces heavy blurred drop shadows with sharp, crisp 1px borders (`border-slate-200/90`) paired with subtle micro-depth (`box-shadow: 0 1px 3px 0 rgba(15, 23, 42, 0.03)`).
- **Interactive Elevation:** Interactive tiles elevate subtly on hover (`translateY(-2px)`) with focused border color transition (`border-slate-400`).

## Shapes

- **Corner Radii:**
  - Action Buttons & Input Fields: `rounded-xl` (12px)
  - Content Cards & Tables: `rounded-2xl` (16px)
  - Status Badges & Pills: `rounded-md` (6px) or `rounded-full` for chips
- **Strictly Refused:** Floppy 32px rounded pill containers and neobrutalist zero-blur offset block shadows.

## Components

- **Navbar Masthead:** Compact, commanding institutional header with high-contrast text and grouped popovers.
- **Division Prospectus Gateway (SectionSelectorScreen):** Architectural prospectus cards with student counts, division wings, and clear call-to-actions.
- **Action Cards (IconCard):** Structural action card with dedicated 44px icon container, live count badge, and clean secondary description.
- **Buttons:** Tactile, balanced buttons with active scale compression (`active:scale-[0.98]`) and accessible focus rings.
- **Badges:** Micro-dot indicators with verified status color pairs.
- **Modal System:** Focused dialogs with dark backdrop blur (`bg-slate-950/60`), structured header, scrollable body, and action footer.
- **Data Tables:** Dense, scannable data grids with sticky headers, subtle row hover states, and tabular figure alignments.

## Do's and Don'ts

### Do
- Always use `JetBrains Mono` or `tabular-nums` for currencies, admission numbers, and marks percentages.
- Always provide immediate tactile feedback (toasts, status badges) on transactions.
- Keep table rows compact, legible, and scannable.
- Maintain high contrast ratios (>= 4.5:1) for all text and badges.

### Don't
- Do NOT use childish pastel bubbles or puffy emoji in navigation.
- Do NOT use gray text on colored buttons or badges.
- Do NOT use floating kickers or redundant eyebrows above headings.
- Do NOT use generic purple/violet gradients or neon AI tropes.
