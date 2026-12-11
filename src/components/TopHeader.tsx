import React, { useState, useRef, useEffect } from 'react';
import { Search, User, Menu, X, Calendar, Download, Database } from 'lucide-react';
import { DatasetMetadata, SidebarView } from '../types/hr';

interface TopHeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  reportingPeriod: string;
  datasetMeta: DatasetMetadata;
  filteredCount: number;
  onOpenMobileMenu: () => void;
  onNavigateView: (view: SidebarView) => void;
  onExportCsv: () => void;
}

export function TopHeader({
  searchQuery,
  onSearchChange,
  reportingPeriod,
  datasetMeta,
  filteredCount,
  onOpenMobileMenu,
  onNavigateView,
  onExportCsv,
}: TopHeaderProps) {
  const [searchExpanded, setSearchExpanded] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (searchExpanded && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchExpanded]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-[#FFFDF5]/95 backdrop-blur-sm border-b border-[#EBE4D0]">
      <div className="px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
        {/* Left: Mobile Trigger + Title & Subtitle */}
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden mt-0.5 sm:mt-0 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#EBE4D0] bg-[#FFFFFF] text-[#181818] hover:bg-[#FFF4C2] transition-colors cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h1 className="font-display text-[20px] sm:text-[23px] font-bold tracking-tight text-[#181818] truncate">
              HR Intelligence Dashboard
            </h1>
            <p className="text-[13px] sm:text-[13.5px] text-[#6E6D68] truncate">
              Workforce insights and employee retention analysis
            </p>
          </div>
        </div>

        {/* Right: Reporting Period, Search, Profile */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Reporting Period */}
          <div className="hidden md:flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FFFFFF] border border-[#EBE4D0] text-[12.5px] text-[#181818] shadow-[0_1px_2px_rgba(24,24,24,0.02)]">
            <Calendar className="h-3.5 w-3.5 text-[#D9A418] shrink-0" />
            <span className="text-[#6E6D68]">Reporting Period:</span>
            <span className="font-semibold tabular-nums whitespace-nowrap">{reportingPeriod}</span>
          </div>

          {/* Search Control */}
          <div className="relative flex items-center">
            {searchExpanded || searchQuery ? (
              <div className="flex items-center bg-[#FFFFFF] border border-[#DFD7BE] rounded-xl px-3 py-2 w-52 sm:w-64 focus-within:border-[#F4C542] focus-within:ring-2 focus-within:ring-[#FFF4C2] transition-all">
                <Search className="h-4 w-4 text-[#6E6D68] shrink-0 mr-2" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search ID, name, role, reason..."
                  className="w-full bg-transparent text-[13px] text-[#181818] placeholder:text-[#99968E] focus:outline-none"
                  aria-label="Search employees, departments, or exit reasons"
                />
                <button
                  type="button"
                  onClick={() => {
                    onSearchChange('');
                    setSearchExpanded(false);
                  }}
                  className="ml-1 text-[#6E6D68] hover:text-[#181818] cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setSearchExpanded(true)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFFFFF] border border-[#EBE4D0] text-[#181818] hover:bg-[#FFF4C2] hover:border-[#F4C542] transition-all duration-150 cursor-pointer"
                aria-label="Search workforce data"
                title="Search employees, roles, or exit reasons"
              >
                <Search className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Profile Menu */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4C542] border border-[#E5B32D] text-[#181818] hover:bg-[#E7B62F] transition-all duration-150 cursor-pointer shadow-xs"
              aria-label="HR Head workspace menu"
              aria-expanded={profileOpen}
            >
              <User className="h-4 w-4" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-[#FFFFFF] border border-[#EBE4D0] shadow-xl p-4 z-50">
                <div className="pb-3 border-b border-[#F1ECDC]">
                  <div className="text-[13.5px] font-bold text-[#181818]">
                    Chief People Officer · HR Desk
                  </div>
                  <div className="text-[12px] text-[#6E6D68] mt-0.5">
                    Reporting Period: {reportingPeriod}
                  </div>
                </div>
                <div className="py-3 space-y-1.5 text-[12.5px] border-b border-[#F1ECDC]">
                  <div className="flex justify-between">
                    <span className="text-[#6E6D68]">Active Source</span>
                    <span className="font-semibold text-[#181818] truncate max-w-[140px]">
                      {datasetMeta.fileName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6E6D68]">Filtered Cohort</span>
                    <span className="font-semibold text-[#181818] tabular-nums">
                      {filteredCount.toLocaleString()} employees
                    </span>
                  </div>
                </div>
                <div className="pt-3 flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onExportCsv();
                      setProfileOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[12.5px] font-medium text-[#181818] hover:bg-[#FFF4C2] transition-colors text-left cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5 text-[#D9A418]" />
                    <span>Export Filtered CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigateView('data');
                      setProfileOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[12.5px] font-medium text-[#181818] hover:bg-[#FFF4C2] transition-colors text-left cursor-pointer"
                  >
                    <Database className="h-3.5 w-3.5 text-[#D9A418]" />
                    <span>Manage Uploaded Dataset</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Compact Mobile Reporting Period Strip */}
      <div className="md:hidden px-4 pb-3 flex items-center gap-2 text-[12px] text-[#6E6D68]">
        <Calendar className="h-3.5 w-3.5 text-[#D9A418] shrink-0" />
        <span>Period: {reportingPeriod}</span>
      </div>
    </header>
  );
}
