import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  AreaChart,
  Area,
  Cell,
} from 'recharts';
import { DashboardMetrics, EmployeeRecord } from '../types/hr';

const PALETTE = {
  yellow: '#F4C542',
  orange: '#E88438',
  grey: '#787D85',
  mutedGreen: '#5E8C6A',
  grid: '#EFEADF',
  axis: '#6E6D68',
};

export function WorkModeAndLocationCharts({ metrics }: { metrics: DashboardMetrics }) {
  const modeColors = [PALETTE.orange, PALETTE.yellow, PALETTE.mutedGreen, PALETTE.grey];
  const locColors = [PALETTE.orange, PALETTE.yellow, PALETTE.grey, PALETTE.mutedGreen, '#D9A418'];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Work Mode Attrition */}
      <div className="card-surface card-surface-interactive rounded-2xl p-5 sm:p-6 min-w-0">
        <h3 className="font-display text-[15.5px] font-bold text-[#181818]">
          Attrition Rate by Work Mode
        </h3>
        <p className="text-[12.5px] text-[#6E6D68] mt-0.5 mb-4">
          Comparison across Remote, Hybrid, and Onsite arrangements
        </p>
        <div className="h-[245px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={metrics.workModeStats} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={PALETTE.grid} />
              <XAxis dataKey="label" tick={{ fill: PALETTE.axis, fontSize: 12 }} axisLine={{ stroke: PALETTE.grid }} tickLine={false} />
              <YAxis tickFormatter={(v) => `${v}%`} tick={{ fill: PALETTE.axis, fontSize: 11.5 }} axisLine={false} tickLine={false} width={44} />
              <Tooltip
                cursor={{ fill: '#FFF9E2' }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const row = payload[0].payload;
                  return (
                    <div className="rounded-xl bg-[#FFFFFF] border border-[#EBE4D0] shadow-lg px-3.5 py-2.5 text-[12.5px] tabular-nums">
                      <div className="font-bold text-[#181818]">{row.label}</div>
                      <div className="mt-1 text-[#555248]">
                        Attrition: <strong className="text-[#181818]">{row.attritionRate}%</strong> ({row.exits} / {row.headcount})
                      </div>
                    </div>
                  );
                }}
              />
              <Bar dataKey="attritionRate" radius={[6, 6, 0, 0]} maxBarSize={52}>
                {metrics.workModeStats.map((entry, idx) => (
                  <Cell key={entry.label} fill={modeColors[idx % modeColors.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Location Attrition */}
      <div className="card-surface card-surface-interactive rounded-2xl p-5 sm:p-6 min-w-0">
        <h3 className="font-display text-[15.5px] font-bold text-[#181818]">
          Attrition Rate by Office Location
        </h3>
        <p className="text-[12.5px] text-[#6E6D68] mt-0.5 mb-4">
          Regional turnover distribution across active hubs
        </p>
        <div className="h-[245px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={metrics.locationStats} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={PALETTE.grid} />
              <XAxis dataKey="label" tick={{ fill: PALETTE.axis, fontSize: 11.5 }} axisLine={{ stroke: PALETTE.grid }} tickLine={false} />
              <YAxis tickFormatter={(v) => `${v}%`} tick={{ fill: PALETTE.axis, fontSize: 11.5 }} axisLine={false} tickLine={false} width={44} />
              <Tooltip
                cursor={{ fill: '#FFF9E2' }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const row = payload[0].payload;
                  return (
                    <div className="rounded-xl bg-[#FFFFFF] border border-[#EBE4D0] shadow-lg px-3.5 py-2.5 text-[12.5px] tabular-nums">
                      <div className="font-bold text-[#181818]">{row.label}</div>
                      <div className="mt-1 text-[#555248]">
                        Attrition: <strong className="text-[#181818]">{row.attritionRate}%</strong> ({row.exits} / {row.headcount})
                      </div>
                    </div>
                  );
                }}
              />
              <Bar dataKey="attritionRate" radius={[6, 6, 0, 0]} maxBarSize={44}>
                {metrics.locationStats.map((entry, idx) => (
                  <Cell key={entry.label} fill={locColors[idx % locColors.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export function MonthlyAndTenureCharts({ metrics }: { metrics: DashboardMetrics }) {
  const bandColors = [PALETTE.orange, PALETTE.yellow, PALETTE.grey, PALETTE.mutedGreen];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Monthly Exits Cadence */}
      <div className="card-surface card-surface-interactive rounded-2xl p-5 sm:p-6 min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
          <div>
            <h3 className="font-display text-[15.5px] font-bold text-[#181818]">
              Monthly Separation Trend
            </h3>
            <p className="text-[12.5px] text-[#6E6D68] mt-0.5">
              Monthly voluntary and involuntary departures over the reporting period
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11.5px] text-[#6E6D68]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#E88438]" /> Voluntary
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#787D85]" /> Involuntary
            </span>
          </div>
        </div>
        {metrics.monthlyTrend.length === 0 ? (
          <div className="h-[245px] flex items-center justify-center text-[13px] text-[#6E6D68] bg-[#FFFDF5] rounded-xl border border-dashed border-[#E5DEC9]">
            No dated exit records available in the current slice.
          </div>
        ) : (
          <div className="h-[245px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics.monthlyTrend} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={PALETTE.grid} />
                <XAxis dataKey="monthLabel" tick={{ fill: PALETTE.axis, fontSize: 11.5 }} axisLine={{ stroke: PALETTE.grid }} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: PALETTE.axis, fontSize: 11.5 }} axisLine={false} tickLine={false} width={38} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const row = payload[0].payload;
                    return (
                      <div className="rounded-xl bg-[#FFFFFF] border border-[#EBE4D0] shadow-lg px-3.5 py-2.5 text-[12.5px] tabular-nums">
                        <div className="font-bold text-[#181818]">{row.monthLabel}</div>
                        <div className="mt-1 space-y-0.5 text-[#555248]">
                          <div>Total Exits: <strong className="text-[#181818]">{row.exits}</strong></div>
                          <div>Voluntary: <strong className="text-[#181818]">{row.voluntary}</strong></div>
                          <div>Involuntary: <strong className="text-[#181818]">{row.involuntary}</strong></div>
                        </div>
                      </div>
                    );
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="voluntary"
                  stackId="1"
                  stroke={PALETTE.orange}
                  fill="#FDE4CF"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="involuntary"
                  stackId="1"
                  stroke={PALETTE.grey}
                  fill="#E4E6E9"
                  strokeWidth={1.8}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Tenure Band Attrition */}
      <div className="card-surface card-surface-interactive rounded-2xl p-5 sm:p-6 min-w-0">
        <h3 className="font-display text-[15.5px] font-bold text-[#181818]">
          Attrition by Employee Tenure Band
        </h3>
        <p className="text-[12.5px] text-[#6E6D68] mt-0.5 mb-4">
          Identifying early-tenure flight risk vs. seasoned departures
        </p>
        <div className="h-[245px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={metrics.tenureBands} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={PALETTE.grid} />
              <XAxis dataKey="band" tick={{ fill: PALETTE.axis, fontSize: 12 }} axisLine={{ stroke: PALETTE.grid }} tickLine={false} />
              <YAxis tickFormatter={(v) => `${v}%`} tick={{ fill: PALETTE.axis, fontSize: 11.5 }} axisLine={false} tickLine={false} width={44} />
              <Tooltip
                cursor={{ fill: '#FFF9E2' }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const row = payload[0].payload;
                  return (
                    <div className="rounded-xl bg-[#FFFFFF] border border-[#EBE4D0] shadow-lg px-3.5 py-2.5 text-[12.5px] tabular-nums">
                      <div className="font-bold text-[#181818]">Tenure: {row.band}</div>
                      <div className="mt-1 space-y-0.5 text-[#555248]">
                        <div>Attrition Rate: <strong className="text-[#181818]">{row.attritionRate}%</strong></div>
                        <div>Exits: <strong className="text-[#181818]">{row.exits}</strong> of {row.headcount} ({row.shareOfExits}% of all exits)</div>
                      </div>
                    </div>
                  );
                }}
              />
              <Bar dataKey="attritionRate" radius={[6, 6, 0, 0]} maxBarSize={48}>
                {metrics.tenureBands.map((entry, idx) => (
                  <Cell key={entry.band} fill={bandColors[idx % bandColors.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export function DepartmentSummaryTable({ metrics }: { metrics: DashboardMetrics }) {
  return (
    <div className="card-surface rounded-2xl overflow-hidden">
      <div className="px-5 sm:px-6 py-4 border-b border-[#EBE4D0]">
        <h3 className="font-display text-[15.5px] font-bold text-[#181818]">
          Department Workforce & Attrition Ledger
        </h3>
        <p className="text-[12.5px] text-[#6E6D68] mt-0.5">
          Headcount distribution, voluntary/involuntary mix, and average leaver tenure
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-[13px]">
          <thead>
            <tr className="bg-[#FFFDF5] border-b border-[#EBE4D0] text-[12px] font-semibold text-[#6E6D68]">
              <th className="py-3 px-4">Department</th>
              <th className="py-3 px-4 text-right">Headcount</th>
              <th className="py-3 px-4 text-right">Active</th>
              <th className="py-3 px-4 text-right">Total Exits</th>
              <th className="py-3 px-4 text-right">Voluntary</th>
              <th className="py-3 px-4 text-right">Involuntary</th>
              <th className="py-3 px-4 text-right">Attrition Rate</th>
              <th className="py-3 px-4 text-right">Avg Leaver Tenure</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3EFE2]">
            {metrics.departmentStats.map((d) => (
              <tr key={d.department} className="hover:bg-[#FFF9E2]/55 transition-colors">
                <td className="py-3 px-4 font-semibold text-[#181818]">{d.department}</td>
                <td className="py-3 px-4 text-right tabular-nums text-[#181818]">{d.headcount}</td>
                <td className="py-3 px-4 text-right tabular-nums text-[#5E8C6A] font-medium">{d.active}</td>
                <td className="py-3 px-4 text-right tabular-nums font-bold text-[#181818]">{d.exits}</td>
                <td className="py-3 px-4 text-right tabular-nums text-[#555248]">{d.voluntaryExits}</td>
                <td className="py-3 px-4 text-right tabular-nums text-[#555248]">{d.involuntaryExits}</td>
                <td className="py-3 px-4 text-right tabular-nums font-bold text-[#181818]">
                  {d.attritionRate.toFixed(1)}%
                </td>
                <td className="py-3 px-4 text-right tabular-nums text-[#555248]">
                  {d.exits > 0 ? `${d.avgTenureLeavers.toFixed(1)} yrs` : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function RecentExitsLedger({ exits }: { exits: EmployeeRecord[] }) {
  const sorted = [...exits].sort((a, b) => (b.exitDate || '').localeCompare(a.exitDate || ''));
  const preview = sorted.slice(0, 25);

  return (
    <div className="card-surface rounded-2xl overflow-hidden">
      <div className="px-5 sm:px-6 py-4 border-b border-[#EBE4D0] flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-[15.5px] font-bold text-[#181818]">
            Separation Records Ledger
          </h3>
          <p className="text-[12.5px] text-[#6E6D68] mt-0.5">
            Showing {preview.length} of {exits.length} recorded exits in the current filter scope
          </p>
        </div>
      </div>
      {preview.length === 0 ? (
        <div className="p-8 text-center text-[13px] text-[#6E6D68]">
          No exit records match the active filter selection.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="bg-[#FFFDF5] border-b border-[#EBE4D0] text-[12px] font-semibold text-[#6E6D68]">
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Job Level</th>
                <th className="py-3 px-4">Exit Type</th>
                <th className="py-3 px-4">Exit Reason</th>
                <th className="py-3 px-4 text-right">Tenure</th>
                <th className="py-3 px-4 text-right">Exit Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EFE2]">
              {preview.map((r) => (
                <tr key={r.employeeId} className="hover:bg-[#FFF9E2]/55 transition-colors">
                  <td className="py-3 px-4 font-mono text-[12px] text-[#6E6D68] whitespace-nowrap">{r.employeeId}</td>
                  <td className="py-3 px-4 font-semibold text-[#181818] whitespace-nowrap">{r.employeeName}</td>
                  <td className="py-3 px-4 text-[#555248] whitespace-nowrap">{r.department}</td>
                  <td className="py-3 px-4 text-[#555248] whitespace-nowrap">{r.jobLevel}</td>
                  <td className="py-3 px-4 text-[#181818] font-semibold whitespace-nowrap">{r.exitType}</td>
                  <td className="py-3 px-4 text-[#555248]">{r.exitReason}</td>
                  <td className="py-3 px-4 text-right tabular-nums text-[#181818] whitespace-nowrap">
                    {r.tenureYears.toFixed(1)} yrs
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-[12px] text-[#6E6D68] whitespace-nowrap">
                    {r.exitDate || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
