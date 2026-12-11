import React from 'react';
import { Users, UserMinus, Percent, Clock } from 'lucide-react';
import { DashboardMetrics, FilterState } from '../types/hr';

interface KpiStripProps {
  metrics: DashboardMetrics;
  filters: FilterState;
}

export function KpiStrip({ metrics, filters }: KpiStripProps) {
  const exitTypeContext =
    filters.exitType === 'All'
      ? `${metrics.voluntaryCount} voluntary · ${metrics.involuntaryCount} involuntary`
      : `${filters.exitType} exits only (${metrics.totalExits} matched)`;

  const rateContext =
    filters.exitType === 'All'
      ? `${metrics.totalExits} exits across ${metrics.totalHeadcount} staff`
      : `${filters.exitType} rate (${metrics.totalExits} / ${metrics.totalHeadcount})`;

  const cards = [
    {
      label: 'Total Headcount',
      value: metrics.totalHeadcount.toLocaleString(),
      subtext: `${metrics.activeCount.toLocaleString()} active · ${metrics.totalHeadcount - metrics.activeCount} separated`,
      icon: Users,
      highlight: false,
    },
    {
      label: 'Total Employee Exits',
      value: metrics.totalExits.toLocaleString(),
      subtext: exitTypeContext,
      icon: UserMinus,
      highlight: false,
    },
    {
      label: 'Overall Attrition Rate',
      value: `${metrics.overallAttritionRate.toFixed(1)}%`,
      subtext: rateContext,
      icon: Percent,
      highlight: true,
    },
    {
      label: 'Average Tenure of Leavers',
      value: metrics.totalExits > 0 ? `${metrics.avgTenureLeavers.toFixed(1)} yrs` : '—',
      subtext:
        metrics.totalExits > 0
          ? `Median ${metrics.medianTenureLeavers.toFixed(1)} yrs · Active avg ${metrics.avgTenureActive.toFixed(1)} yrs`
          : `Active avg tenure ${metrics.avgTenureActive.toFixed(1)} yrs`,
      icon: Clock,
      highlight: false,
    },
  ];

  return (
    <section aria-label="Key attrition metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="card-surface card-surface-interactive rounded-2xl p-5 sm:p-6 flex flex-col justify-between"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="text-[13px] font-semibold text-[#6E6D68]">{card.label}</span>
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                  card.highlight
                    ? 'bg-[#F4C542] border-[#E5B32D] text-[#181818]'
                    : 'bg-[#FFF4C2] border-[#F3DF93] text-[#181818]'
                }`}
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>

            <div className="mt-3.5 flex items-baseline gap-2">
              <span
                className={`font-display text-[31px] leading-none font-bold tracking-tight tabular-nums ${
                  card.highlight
                    ? 'bg-[#FFF4C2] px-2.5 py-1 rounded-lg text-[#181818]'
                    : 'text-[#181818]'
                }`}
              >
                {card.value}
              </span>
            </div>

            <div className="mt-3.5 pt-3 border-t border-[#F4EFE0] text-[12px] text-[#6E6D68] tabular-nums truncate">
              {card.subtext}
            </div>
          </div>
        );
      })}
    </section>
  );
}
