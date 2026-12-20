import { Percent } from 'lucide-react';
import { DataExplorerToolbar } from './DataExplorerToolbar';
import { SelectMenu, type SelectMenuOption } from './SelectMenu';

export type BillingConcessionFilter = 'all' | 'discounted' | 'standard';

interface PupilBillingFiltersProps {
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  concessionFilter: BillingConcessionFilter;
  onConcessionFilterChange: (value: BillingConcessionFilter) => void;
  classFilter: string;
  onClassFilterChange: (value: string) => void;
  totalPupils: number;
  discountedPupils: number;
  classOptions: SelectMenuOption[];
  searchPlaceholder?: string;
  showConcessionFilter?: boolean;
}

/**
 * Standard pupil-register controls for Billing and any future student financial view.
 * Keep the search, concession segmentation and class scope in one predictable place.
 */
export function PupilBillingFilters({
  searchQuery,
  onSearchQueryChange,
  concessionFilter,
  onConcessionFilterChange,
  classFilter,
  onClassFilterChange,
  totalPupils,
  discountedPupils,
  classOptions,
  searchPlaceholder = 'Search pupil name, admission #, parent...',
  showConcessionFilter = true,
}: PupilBillingFiltersProps) {
  return <DataExplorerToolbar
    searchValue={searchQuery}
    onSearchChange={onSearchQueryChange}
    searchPlaceholder={searchPlaceholder}
    searchAriaLabel="Search billing records"
    filters={<>{showConcessionFilter && <div className="dashboard-filter-group" aria-label="Concession filter"><button type="button" onClick={() => onConcessionFilterChange('all')} className={`dashboard-filter ${concessionFilter === 'all' ? 'dashboard-filter-active' : ''}`}>All ({totalPupils})</button><button type="button" onClick={() => onConcessionFilterChange('discounted')} className={`dashboard-filter flex items-center gap-1 ${concessionFilter === 'discounted' ? 'dashboard-filter-active' : ''}`}><Percent size={11} />Discounted ({discountedPupils})</button><button type="button" onClick={() => onConcessionFilterChange('standard')} className={`dashboard-filter ${concessionFilter === 'standard' ? 'dashboard-filter-active' : ''}`}>Standard ({totalPupils - discountedPupils})</button></div>}<SelectMenu value={classFilter} options={classOptions} onChange={onClassFilterChange} ariaLabel="Class filter" menuTitle="Choose a class" className="min-w-[15rem]" /></>}
  />;
}
