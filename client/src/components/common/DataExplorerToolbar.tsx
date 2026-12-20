import type { ReactNode } from 'react';
import { Search } from 'lucide-react';
import { SelectMenu, type SelectMenuOption } from './SelectMenu';

export interface DataExplorerFilter {
  value: string;
  onChange: (value: string) => void;
  options: SelectMenuOption[];
  ariaLabel: string;
  menuTitle?: string;
  className?: string;
  /** When provided, show a removable chip if the value differs from this default. */
  defaultValue?: string;
}


interface DataExplorerToolbarProps {
  /** Use a custom search control only for specialised search experiences. */
  search?: ReactNode;
  /** Standard search API: no page-level input styling required. */
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  searchAriaLabel?: string;
  /** Standard select filters: declare data, not UI markup. */
  filterOptions?: DataExplorerFilter[];
  /** Reserved for specialised controls such as segmented filters. */
  filters?: ReactNode;
  activeFilters?: { label: string; onRemove: () => void }[];
  onClearFilters?: () => void;
}

/**
 * Shared register toolbar for every data page. Prefer the standard search props;
 * individual pages only supply their state, placeholder and filter controls.
 */
export function DataExplorerToolbar({ search, searchValue, onSearchChange, searchPlaceholder = 'Search records...', searchAriaLabel = 'Search records', filterOptions, filters, activeFilters, onClearFilters }: DataExplorerToolbarProps) {
  const standardSearch = typeof searchValue === 'string' && onSearchChange
    ? <div className="system-search-field flex-1 w-full"><Search size={16} aria-hidden="true" /><input type="search" aria-label={searchAriaLabel} placeholder={searchPlaceholder} value={searchValue} onChange={(event) => onSearchChange(event.target.value)} className="w-full" /></div>
    : null;
  const standardFilters = filterOptions?.map((filter) => <SelectMenu key={filter.ariaLabel} value={filter.value} options={filter.options.some((option) => option.value === filter.value) ? filter.options : [...filter.options, { value: filter.value, label: filter.value }]} onChange={filter.onChange} ariaLabel={filter.ariaLabel} menuTitle={filter.menuTitle} className={filter.className} />);

  const derivedActive = filterOptions?.filter((filter) => filter.defaultValue !== undefined && filter.value !== filter.defaultValue).map((filter) => ({ label: `${filter.ariaLabel}: ${filter.options.find((option) => option.value === filter.value)?.label ?? filter.value}`, onRemove: () => filter.onChange(filter.defaultValue!) })) ?? [];
  const visibleActive = activeFilters ?? derivedActive;
  const clearFilters = onClearFilters ?? (derivedActive.length ? () => filterOptions?.forEach((filter) => { if (filter.defaultValue !== undefined) filter.onChange(filter.defaultValue); }) : undefined);

  return <section className="workspace-panel p-4">
    <div className="flex flex-col items-center gap-2.5 sm:flex-row sm:flex-wrap">
      {(search ?? standardSearch) && <div className="w-full min-w-0 flex-1 sm:min-w-[14rem]">{search ?? standardSearch}</div>}
      {(filters || standardFilters?.length) ? <div className="flex w-full min-w-0 max-w-full flex-wrap items-center gap-2 sm:w-auto">{filters}{standardFilters}</div> : null}
    </div>
    {!!visibleActive.length && <div className="mt-3 flex flex-wrap items-center gap-2" aria-label="Active filters">
      {visibleActive.map((filter) => <button key={filter.label} type="button" onClick={filter.onRemove} aria-label={`Remove ${filter.label} filter`} className="dashboard-filter dashboard-filter-active">{filter.label} <span aria-hidden="true">×</span></button>)}
      {clearFilters && <button type="button" onClick={clearFilters} className="dashboard-filter">Clear filters</button>}
    </div>}
  </section>;
}
