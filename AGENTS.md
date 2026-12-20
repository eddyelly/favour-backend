# UI development

- Before changing UI, inspect `docs/ui-design-system.md` and the existing components in `client/src/components/common`.
- The Principal Dashboard (`SchoolAdminDashboard.tsx`) and Student register and record (`StudentList.tsx`, `StudentProfile.tsx`) are the visual and interaction references. They take precedence over older conflicting design documentation.
- Reuse the shared search/filter toolbar, table surfaces, row trigger and detail drawer where the feature needs those interactions. Keep data, filtering, actions and permissions in the feature.
- Use existing theme tokens and components instead of copying styles or hard-coding values already represented by tokens. Extend shared components for demonstrated needs without embedding feature-specific logic.
- Keep labels, keyboard and focus behavior, responsive layouts and existing functionality intact. Update the design-system guide when shared patterns change, and run the relevant checks.
