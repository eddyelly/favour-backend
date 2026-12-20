# Shared UI design system

The Principal Dashboard (`SchoolAdminDashboard.tsx`) and Student register and record (`StudentList.tsx` and `StudentProfile.tsx`) are the primary visual and interaction references. This guide maps those references to reusable code. The older [DESIGN.md](../DESIGN.md) contains historical direction; where it conflicts with the reference pages, follow the pages and this guide.

## Current migration status

The shared primitives, styling tokens, table behavior, drawer shell, and select menus are ready to use across the app. These areas have also received direct, page-level migration:

- Students: list and student record drawer.
- Staff: directory, materials, points history, tasks, and referrals.
- Finance and academics: Books of Accounts, fee management, awards, curriculum and results use shared register patterns in varying degrees.
- Communications: message summary, search and filters, history register, and record details use the shared workspace patterns.

Other role pages still use the compatibility styling in `client/src/index.css`. It keeps their visual language aligned, but they should be migrated one page at a time rather than treated as fully redesigned.

Food Log, General Store, Purchase Orders, Uniform Inventory, Expenses, and the class-teacher and parent dashboards use shared page headers. Food Log, General Store, Expenses, and Uniform Inventory use the Books of Accounts `RegisterSurface` and `dashboard-table` treatment, with shared row drawers for their records. General Store uses shared metrics, separate inventory and movement filters, and the shared form layout for issuing stock. Expense and uniform summaries and the class-teacher and parent summaries use `PageMetric`. Some legacy forms and surfaces still need migration.

Native fields in student registration and profile, payments, procurement, staff, communications and curriculum forms use `FormField` where they have a single associated control. The report-card and cash-handover tables use `TableScroll` and `dashboard-table`; report-card print content keeps its own document layout. Academic and staff registers use `DrawerTableRow` for record rows, including keyboard activation.

## Source of truth

| Purpose | Use |
| --- | --- |
| Visual references | `SchoolAdminDashboard.tsx`, `StudentList.tsx`, `StudentProfile.tsx` |
| Design tokens and shared CSS recipes | `client/src/index.css` |
| Standard page surface | `client/src/components/common/dashboard/DashboardPanel.tsx` |
| Summary metric card | `client/src/components/common/StatCard.tsx` |
| Record drawer shell | `client/src/components/common/DetailDrawer.tsx` |
| Overflow-safe select menu | `client/src/components/common/SelectMenu.tsx` |
| Page heading and actions | `client/src/components/common/WorkspacePageHeader.tsx` |
| Empty or filtered results | `client/src/components/common/EmptyState.tsx` |
| Search and filters | `client/src/components/common/DataExplorerToolbar.tsx` |
| Table and row trigger | `TableScroll.tsx`, `RegisterSurface.tsx`, `DrawerTableRow.tsx` in `client/src/components/common` |

Do not duplicate these primitives in a feature folder. Extend the shared primitive or add a reusable class in `index.css` when a pattern will recur.

## Visual foundations

The global interface font is Plus Jakarta Sans, shared by the Principal Dashboard, sidebar, pages and native controls through `--font-interface` in `client/src/index.css`. The font is loaded in `client/index.html` with a system-font fallback. Use `font-mono` or `font-mono-code` only where the existing design calls for JetBrains Mono, such as financial figures and record identifiers.

Use the dashboard tokens instead of introducing ad-hoc colours:

- Canvas: `--dashboard-canvas`
- Primary panel: `--dashboard-panel`
- Muted panel and table header: `--dashboard-panel-muted`
- Borders: `--dashboard-line`
- Main and subdued text: `--dashboard-text`, `--dashboard-muted`
- Metric accents: `--dashboard-pink`, `--dashboard-yellow`, `--dashboard-blue`, `--dashboard-lilac`
- Active-tab and focus treatment: `--dashboard-selected`

The system is calm, legible, and operational. White panels have a thin border and restrained shadow; cards should not be nested merely for decoration. Use `tabular-nums` (and `font-mono` when appropriate) for money, admission numbers, percentages, marks, quantities, and dates.

## Page recipe

Use this hierarchy for an operational page:

```tsx
<div className="workspace-page space-y-5">
  <header className="workspace-page-header">
    <div>
      <h1 className="workspace-page-title">Page title</h1>
      <p className="workspace-page-description">One concise purpose statement.</p>
    </div>
    <button className="dashboard-action dashboard-action-primary">Primary action</button>
  </header>

  <nav className="workspace-tabs" aria-label="Page sections">
    <button className="workspace-tab workspace-tab-active">Overview</button>
    <button className="workspace-tab">History</button>
  </nav>

  <section className="workspace-panel overflow-hidden">...</section>
</div>
```

Use `DashboardPanel` when a semantic section needs the same white surface. Use `dashboard-surface-muted` for a genuinely secondary group, not as an extra wrapper around every block.

Use `workspace-register` for a complete data-view surface containing a title, optional filters, and a table or register. It applies the same panel, table-header, row-divider, and hover treatment used by the Billing ledger, so sibling data views stay visually consistent.

Use `financial-statement` for cashbooks, journals, trial balances, statements, receivables, and payables. It gives accounting views the same surface and table treatment without adding irrelevant filters to fixed financial statements.

## Metrics

For operational summaries, use `PageMetric` as in Books of Accounts; it accepts an optional `detail` for real context. The Principal Dashboard uses `StatCard` with `variant="dashboard"` and its existing time-period decoration; do not reuse that decoration where it would misrepresent the data. For record drawers, use compact `DrawerMetric` summaries with a restrained accent.

For richer content that cannot fit a single metric value, use `MetricPanel` with a dashboard accent. Purchase Orders uses it for the supplier/item and order-value panels; its `WorkflowProgress` shows the order's existing stages with the same selected and muted colours. Grid rows stretch the panels to the same height without clipping lengthy content.

The shared `Button` also provides a `blue` variant using the dashboard blue token, as used for the compact action inside the yellow Purchase Orders panel.

Page-level metric cards may use a related decorative Lucide icon positioned at the lower-right with `aria-hidden="true"`. Drawer summaries avoid oversized decorative icons and keep values readable on a neutral surface.

```tsx
<div className="grid gap-3 sm:grid-cols-3">
  <div className="dashboard-metric-blue relative flex min-h-[104px] flex-col justify-between overflow-hidden rounded-xl px-4 py-4">
    <span className="relative z-10 font-semibold">Assigned classes</span>
    <strong className="relative z-10 tabular-nums">3</strong>
    <GraduationCap aria-hidden="true" className="absolute -bottom-2 -right-2 opacity-15" />
  </div>
</div>
```

## Tables and clickable records

Tables are dense and scan-friendly, wrapped in `workspace-panel overflow-hidden` with an inner `overflow-x-auto` only when needed. Use `workspace-table` or `dashboard-table`, a muted header, and a subtle hover state.

When a row has a full record, use `DrawerTableRow` to open a detail drawer with mouse or keyboard. Buttons inside that row must call `event.stopPropagation()` in their click handlers so their direct action remains independent; the row ignores keyboard events originating from child controls.

```tsx
<DrawerTableRow label={`View ${record.name}`} onOpen={() => setViewRecord(record)}>
  <td>...</td>
  <td>
    <button onClick={(event) => { event.stopPropagation(); approve(record); }}>
      Approve
    </button>
  </td>
</DrawerTableRow>
```

Person records use `dashboard-avatar` plus the person’s first and last initial in both the table and the drawer. Do not use a generic icon in place of an available name-derived initial.

## Detail drawers

Use `DetailDrawer` for record inspection so the user stays in context. It owns the backdrop, escape handling, focus containment and restoration, body-scroll lock, fixed header, responsive width, and scroll containment. `RecordDetailDrawer` and `DrawerSection` compose the shell for ordinary records; StudentProfile retains its specialised inner content.

`DrawerHero` and `DrawerMetric` in `RecordDetailDrawer.tsx` reuse the Student record's identity surface and compact facts for other records. Drawer facts use a small relevant icon beside a label and value on a neutral outlined surface; pass an `aria-hidden` Lucide icon to `DrawerMetric`. Page-level metrics retain their dashboard colours. Trial Balance, Cashbook, Balance Sheet, and payment details show how to combine these facts with accounting tables and labelled details. Keep debit/credit and receipt/payment columns readable with a scrollable `RegisterSurface`; do not fabricate missing statement figures.

- Use the standard outer scroll for ordinary records.
- Use `contentScroll="inner"` only when the drawer has fixed content plus its own tabbed content area, as in the student profile.
- Build the record body from the shared hero, compact `DrawerMetric` summaries where needed, and `dashboard-surface` sections.
- Use `student-record-data-list` and `student-section-header` for compact labelled facts and section intros. Despite their historic names, these are shared record-detail recipes.
- Preserve the student profile’s bespoke header, metadata row, missing-document action, and inner tab scrolling; do not simplify it into a generic drawer.

## Inputs, menus, and modals

For multi-section forms, use `FormSection`, `FormGrid`, `FormChoiceGroup`, `FormSummary`, and `FormActions` from `client/src/components/common/FormLayout.tsx`. The student, duty report, uniform, cash handover, food stock and compose-message forms use these shared patterns. Sections have a title, optional description and dashboard accent; grids stack on narrow screens; choices expose their selected state; summaries and actions share the dashboard treatment. Supply each feature's own options, state, conditional fields, and validation. Use `FormField` for native controls and `SelectMenu` for the shared custom dropdown. Use the shared `Modal` width appropriate to the content; wide tables should remain scrollable on narrow screens.

Use `ChoiceSwitcher` for page views and `FormChoiceGroup` for labelled form choices. Both use the same shared switcher as the staff Directory/Materials views and communication channels. Options stay aligned in one row and the group scrolls horizontally when the available width is too small.

General Store uses `ChoiceSwitcher` to alternate between its stock register and movement history. Each view keeps its own search and filter state and shows only the toolbar relevant to that view.

```tsx
<FormSection title="Contact details" description="How the school can reach this person.">
  <FormGrid>
    <FormField label="Name"><input value={name} onChange={handleNameChange} /></FormField>
    <FormField label="Phone"><input type="tel" value={phone} onChange={handlePhoneChange} /></FormField>
  </FormGrid>
</FormSection>
```

Single-line text, search, date, number and native select fields use the shared pill radius `--input-radius`, matching the rounded search and Upload Teaching Resource controls. `SelectMenu` uses the same token. Multiline textareas use `--textarea-radius`; native checkboxes, radio buttons, file inputs and range controls keep their appropriate shapes. Prefer these shared defaults over page-specific radius classes.

Use `FormField` with one native input, select, or textarea to connect its visible label to the control. The label can be text or React content (for example, a required marker). The control retains its normal React props and can provide its own `id`. `labelClassName` preserves contextual label styling when needed. For example, the General Store issue form uses:

```tsx
<FormField label="Quantity to Issue">
  <input type="number" min={1} value={qty} onChange={handleQuantityChange} />
</FormField>
```

Wrap wide tables in `TableScroll` and pass the existing border and radius classes through `className`, as in Food Log. Keep filtering, validation, and record actions in the feature. The shared `Modal` provides an accessible dialog name, keyboard focus containment, Escape to close, and focus restoration.

The action tokens `--dashboard-primary-hover`, `--dashboard-primary-text`, `--dashboard-focus`, `--dashboard-action-radius`, and `--dashboard-action-shadow` complement the existing dashboard palette. Tailwind's spacing and breakpoint utilities remain the project-wide scales; prefer them to adding one-off values. The theme also defines semantic positive, warning, negative, and information colors for light and dark modes.

Use `SelectMenu` for the custom select treatment. It renders its option panel in a portal and repositions it on scroll/resize, so it remains visible inside dialogs and drawers rather than being clipped at the left or by an overflow container.

For operational filtering, use these shared pieces rather than page-specific controls:

- `workspace-tabs` plus `workspace-tab` / `workspace-tab-active` for view switching.
- `dashboard-filter-group` plus `dashboard-filter` / `dashboard-filter-active` for compact segmented filters.
- `system-search-field` for a search input; place the icon and input inside this shared wrapper for the standard rounded search treatment.
- `SelectMenu` for class, subject, status, and other option lists, including long lists that need portal overflow behavior.

For a data-heavy register, use `DataExplorerToolbar` with `searchValue`, `onSearchChange`, and `filterOptions`. The toolbar owns search and select styling; pages own the actual filtering. Custom segmented controls can be passed via `filters` alongside `filterOptions`. See Academic Awards and Books of Accounts for examples. Use it when searching or narrowing is useful; do not add empty filters to small, fixed records merely for visual consistency.

Use `recordFilterOptions(records.map(...), 'All ...')` to derive choices from the same records as the register, respecting its existing data scope. Set a filter's `defaultValue` to `'all'` to get removable active-filter chips and a clear action. Search and filter the records inside the feature, render a no-results state, and keep summary metrics labelled according to whether they cover all records or just the filtered view. Duty Reports, Curriculum, Staff Tasks and Referrals show column-specific examples. Marks entry deliberately retains its class, subject and assessment scope selections.

StudentList combines `DataExplorerToolbar`, `TableScroll`, and `DrawerTableRow`: the page supplies search and filter state, record cells, and row actions, while `App.tsx` supplies the selected student to `DetailDrawer`. The toolbar can also display removable `activeFilters` and an `onClearFilters` action; StudentList uses these for its class, arrangement and fee filters. Keep section selection and other feature-specific reset rules in the feature.

Before adding a new shared variant, check whether an existing component already handles the real use case. Extend it when a repeated need has a clear API; keep one-off content and business rules in the feature. Document new shared behavior here with a real usage example.

Keep modal and form layouts within the workspace’s side margins. Do not create a scrollable full-page background behind an open drawer or modal; the overlay component owns the scroll boundary.

## Guardrails

- Prefer one meaningful panel over stacks of unnecessary white containers.
- Do not introduce gradients, neon, generic purple AI styling, or oversized pill-shaped content cards.
- Do not make accent colours so pale that labels or values lose contrast.
- Retain visible labels and status text; colour is supporting information, never the only indicator.
- Keep left and right drawer padding symmetrical.
- Check both narrow and wide screens. Tables may scroll horizontally inside their own panel, but the document must not acquire accidental horizontal overflow.

## Starting a new page in another chat

Use this handoff prompt:

> Read `DESIGN.md` and `docs/ui-design-system.md`. Restyle `[page name]` using the existing shared workspace primitives in `client/src/index.css`: page header, tabs, panels, metric cards, operational tables, and `DetailDrawer` record views. Preserve existing behavior and data. Make rows with full records open the shared drawer, and use `SelectMenu` for custom selects.

After implementation, run `npm run build --prefix client`. For a broader regression check, run `npm run verify --prefix client`.

## Empty states

Use `EmptyState` with a relevant Lucide icon, a specific title and a short explanation. Distinguish an empty register from a search with no matches. Offer an existing create/import action where permitted, or a clear-search-and-filters action for filtered results. Use `embedded` inside an existing panel to avoid a nested surface. See Student records, Lesson plans, Examination templates and General Store for examples.

For registers, render either the table or its empty state inside the register surface. Do not display an empty table header beneath a separate no-records message.

Billing and Books of Accounts use the same empty state for their registers and filtered results. Keep fixed accounting statement rows when they convey a real statement; use the empty state for an empty list of periods, records or account transactions. Clear-filter actions must reset all filters that affect that register.

## Staff sign-in and UI routes

`AuthGate.tsx` uses the same dashboard canvas, panel, accent tokens, shared `FormField` labels and `Button` actions as the workspace. Its introduction uses the muted panel surface and the existing crest; sign-in and mandatory password changes retain the same form layout on mobile and desktop, in light and dark themes.

`client/src/routing/routes.ts` maps module/tab navigation to browser paths. The sidebar, dashboards, global search and student drawers use this map, so refresh and browser Back/Forward preserve the current view. Examples: `/dashboard`, `/students`, `/students/:id`, `/staff/tasks`, `/academics/exams`, `/finance/billing`, `/stock/general`, and `/communications`. `/` resolves to the dashboard after sign-in. Unknown paths show the shared empty state with a dashboard action.

Unauthenticated visits go to `/login?next=...`. Accounts requiring a new password go to `/change-password?next=...` before entering the workspace. Only recognized local workspace paths can be return destinations. Division selection retains a requested module rather than resetting navigation to the dashboard. Server authentication and authorization remain responsible for access to school data.
