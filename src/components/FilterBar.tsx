import React from 'react';
import { Filter, RotateCcw } from 'lucide-react';
import { FilterOptions, FilterState } from '../types/hr';

interface FilterBarProps {
  filters: FilterState;
  options: FilterOptions;
  onChangeFilter: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void;
  onResetFilters: () => void;
  matchedCohortCount: number;
  matchedExitsCount: number;
  totalDatasetCount: number;
}

export function FilterBar({
  filters,
  options,
  onChangeFilter,
  onResetFilters,
  matchedCohortCount,
  matchedExitsCount,
  totalDatasetCount,
}: FilterBarProps) {
  const hasActiveFilters =
    filters.department !== 'All' ||
    filters.jobLevel !== 'All' ||
    filters.location !== 'All' ||
    filters.workMode !== 'All' ||
    filters.exitType !== 'All' ||
    filters.searchQuery.trim() !== '';

  const getSelectClass = (isFiltered: boolean) =>
    `w-full rounded-xl border px-3 py-2.5 text-[13px] font-medium transition-all duration-150 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#FFF4C2] ${
      isFiltered
        ? 'border-[#F4C542] bg-[#FFF9E2] text-[#181818] font-semibold'
        : 'border-[#EBE4D0] bg-[#FFFDF5] text-[#181818] hover:border-[#D9C890]'
    }`;

  return (
    <section
      aria-label="Workforce filters"
      className="card-surface rounded-2xl p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5 text-[13.5px] font-bold text-[#181818]">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FFF4C2] text-[#181818]">
            <Filter className="h-3.5 w-3.5" />
          </span>
          <span>Interactive Cohort Filters</span>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-[12.5px] text-[#6E6D68]">
          <span className="tabular-nums">
            Showing <strong className="text-[#181818] font-bold">{matchedCohortCount.toLocaleString()}</strong> of{' '}
            {totalDatasetCount.toLocaleString()} employees ·{' '}
            <strong className="text-[#181818] font-bold">{matchedExitsCount.toLocaleString()}</strong> exits
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F4C542] hover:bg-[#E7B62F] px-3 py-1.5 text-[12px] font-bold text-[#181818] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-2xs"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset filters</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3.5">
        <div>
          <label htmlFor="filter-dept" className="block text-[12px] font-medium text-[#6E6D68] mb-1.5">
            Department
          </label>
          <select
            id="filter-dept"
            value={filters.department}
            onChange={(e) => onChangeFilter('department', e.target.value)}
            className={getSelectClass(filters.department !== 'All')}
          >
            <option value="All">All Departments</option>
            {options.departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-level" className="block text-[12px] font-medium text-[#6E6D68] mb-1.5">
            Job Level
          </label>
          <select
            id="filter-level"
            value={filters.jobLevel}
            onChange={(e) => onChangeFilter('jobLevel', e.target.value)}
            className={getSelectClass(filters.jobLevel !== 'All')}
          >
            <option value="All">All Job Levels</option>
            {options.jobLevels.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-location" className="block text-[12px] font-medium text-[#6E6D68] mb-1.5">
            Location
          </label>
          <select
            id="filter-location"
            value={filters.location}
            onChange={(e) => onChangeFilter('location', e.target.value)}
            className={getSelectClass(filters.location !== 'All')}
          >
            <option value="All">All Locations</option>
            {options.locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-workmode" className="block text-[12px] font-medium text-[#6E6D68] mb-1.5">
            Work Mode
          </label>
          <select
            id="filter-workmode"
            value={filters.workMode}
            onChange={(e) => onChangeFilter('workMode', e.target.value)}
            className={getSelectClass(filters.workMode !== 'All')}
          >
            <option value="All">All Work Modes</option>
            {options.workModes.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-exittype" className="block text-[12px] font-medium text-[#6E6D68] mb-1.5">
            Exit Type
          </label>
          <select
            id="filter-exittype"
            value={filters.exitType}
            onChange={(e) =>
              onChangeFilter('exitType', e.target.value as FilterState['exitType'])
            }
            className={getSelectClass(filters.exitType !== 'All')}
          >
            <option value="All">All Exit Types</option>
            <option value="Voluntary">Voluntary Exits</option>
            <option value="Involuntary">Involuntary Exits</option>
          </select>
        </div>
      </div>
    </section>
  );
}
