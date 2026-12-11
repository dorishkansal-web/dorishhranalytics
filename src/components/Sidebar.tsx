import React from 'react';
import {
  LayoutDashboard,
  Users,
  TrendingDown,
  FileText,
  Lightbulb,
  Database,
  Upload,
  X,
} from 'lucide-react';
import { DatasetMetadata, SidebarView } from '../types/hr';

interface SidebarProps {
  activeView: SidebarView;
  onSelectView: (view: SidebarView) => void;
  datasetMeta: DatasetMetadata;
  onQuickUploadClick: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: SidebarView; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'workforce', label: 'Workforce Analytics', icon: Users },
  { id: 'attrition', label: 'Attrition Analysis', icon: TrendingDown },
  { id: 'exits', label: 'Exit Insights', icon: FileText },
  { id: 'recommendations', label: 'HR Recommendations', icon: Lightbulb },
  { id: 'data', label: 'Data Management', icon: Database },
];

export function Sidebar({
  activeView,
  onSelectView,
  datasetMeta,
  onQuickUploadClick,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const sidebarBody = (
    <div className="flex h-full flex-col justify-between bg-[#F9DC75] border-r border-[#EBC952] px-4 py-6 text-[#181818]">
      <div>
        {/* Brand Logo */}
        <div className="flex items-center justify-between px-2 pb-6 mb-5 border-b border-[#181818]/10">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#181818] text-[#F4C542] shadow-sm">
              <svg
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle cx="11" cy="11" r="6.5" stroke="#F4C542" strokeWidth="2.1" />
                <path d="M16 16L20.5 20.5" stroke="#F4C542" strokeWidth="2.1" strokeLinecap="round" />
                <path d="M8.5 13V9.5M11 13V7.8M13.5 13V10.5" stroke="#FFFDF5" strokeWidth="1.9" strokeLinecap="round" />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="font-display text-[18px] font-bold tracking-tight text-[#181818] truncate">
                AttritionLens
              </div>
              <div className="text-[11.5px] font-medium text-[#3E3518] truncate">
                HR Attrition Story Desk
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden rounded-lg p-2 text-[#181818] hover:bg-[#FFFDF5]/60 transition-colors cursor-pointer"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1.5" aria-label="Primary sections">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectView(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] transition-all duration-150 whitespace-nowrap shrink-0 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#181818] ${
                  isActive
                    ? 'bg-[#FFFFFF] text-[#181818] font-bold shadow-[0_2px_8px_rgba(24,24,24,0.08)]'
                    : 'text-[#2B240E] font-medium hover:bg-[#FFFDF5]/55 hover:text-[#181818]'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 transition-colors ${
                    isActive ? 'text-[#D9A418]' : 'text-[#3D3314]'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Active Dataset Summary & Quick Upload */}
      <div className="mt-6 rounded-2xl bg-[#FFFDF5] border border-[#E6C75C] p-4 shadow-[0_2px_10px_rgba(24,24,24,0.05)]">
        <div className="text-[11px] font-semibold text-[#6E6D68]">Active Dataset</div>
        <div className="mt-1 text-[13px] font-bold text-[#181818] truncate" title={datasetMeta.fileName}>
          {datasetMeta.fileName}
        </div>
        <div className="mt-0.5 text-[12px] text-[#555248] tabular-nums">
          {datasetMeta.rowCount.toLocaleString()} records · {datasetMeta.sourceType === 'built-in' ? 'Built-in' : 'Uploaded'}
        </div>
        <button
          type="button"
          onClick={() => {
            onQuickUploadClick();
            onCloseMobile();
          }}
          className="mt-3.5 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#181818] hover:bg-[#2E2E2E] text-[#FFFDF5] font-semibold text-[12.5px] px-3 py-2.5 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
        >
          <Upload className="h-3.5 w-3.5 shrink-0 text-[#F4C542]" />
          <span>Upload Excel / CSV</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block lg:w-64 xl:w-[268px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {sidebarBody}
      </aside>

      {/* Mobile & Tablet Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#181818]/35 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
}
