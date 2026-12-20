import type { SelectMenuOption } from './SelectMenu';

/** Build stable choices from the records currently in scope. */
export function recordFilterOptions(values: Iterable<string | null | undefined>, allLabel: string): SelectMenuOption[] {
  return [{ value: 'all', label: allLabel }, ...Array.from(new Set(Array.from(values).filter((value): value is string => Boolean(value?.trim())))).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).map((value) => ({ value, label: value }))];
}
