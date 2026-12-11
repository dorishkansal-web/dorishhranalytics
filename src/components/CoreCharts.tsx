import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { DashboardMetrics } from '../types/hr';

interface CoreChartsProps {
  metrics: DashboardMetrics;
}

const PALETTE = {
  yellow: '#F4C542',
  orange: '#E88438',
  grey: '#787D85',
  mutedGreen: '#5E8C6A',
  grid: '#EFEADF',
  axis: '#6E6D68',
};

function EmptyChartState({ message }: { message: string }) {
  return (
    <div className="h-[260px] flex flex-col items-center justify-center text-center px-6 bg-[#FFFDF5] rounded-xl border border-dashed border-[#E5DEC9]">
      <p className="text-[13.5px] font-semibold text-[#181818]">No exit data for this selection</p>
      <p className="mt-1 text-[12.5px] text-[#6E6D68] max-w-xs">{message}</p>
    </div>
  );
}

export function DepartmentAttritionChart({ metrics }: CoreChartsProps) {
  const data = metrics.departmentStats;
  const avgRate = metrics.overallAttritionRate;

  const getBarColor = (rate: number, idx: number) => {
    if (idx === 0 && rate > 0) return PALETTE.orange;
    if (rate >= avgRate && rate > 0) return PALETTE.yellow;
    if (rate > 0 && rate <= avgRate * 0.72) return PALETTE.mutedGreen;
    return PALETTE.grey;
  };

  return (
    <div className="card-surface card-surface-interactive rounded-2xl p-5 sm:p-6 flex flex-col min-w-0">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
        <div>
          <h3 className="font-display text-[15.5px] font-bold text-[#181818]">
            Department-wise Attrition Rate
          </h3>
          <p className="text-[12.5px] text-[#6E6D68] mt-0.5">
            Percentage of department headcount that exited
          </p>
        </div>
        {data.length > 0 && (
          <span className="text-[12px] font-semibold text-[#181818] bg-[#FFF4C2] px-2.5 py-1 rounded-lg tabular-nums whitespace-nowrap">
            Peak: {data[0].department} ({data[0].attritionRate}%)
          </span>
        )}
      </div>

      {/* Compact color key */}
      {data.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-[#6E6D68] mb-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#E88438]" /> Highest risk
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#F4C542]" /> Above avg
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#787D85]" /> Moderate
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#5E8C6A]" /> Low / Stable
          </span>
        </div>
      )}

      {data.length === 0 ? (
        <EmptyChartState message="Adjust your active filters to compare attrition rates across departments." />
      ) : (
        <div className="h-[260px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={PALETTE.grid} />
              <XAxis
                dataKey="department"
                tick={{ fill: PALETTE.axis, fontSize: 11.5 }}
                axisLine={{ stroke: PALETTE.grid }}
                tickLine={false}
                interval={0}
                angle={data.length > 5 ? -18 : 0}
                textAnchor={data.length > 5 ? 'end' : 'middle'}
                height={data.length > 5 ? 48 : 30}
              />
              <YAxis
                tickFormatter={(v) => `${v}%`}
                tick={{ fill: PALETTE.axis, fontSize: 11.5 }}
                axisLine={false}
                tickLine={false}
                width={44}
              />
              <Tooltip
                cursor={{ fill: '#FFF9E2' }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const row = payload[0].payload;
                  return (
                    <div className="rounded-xl bg-[#FFFFFF] border border-[#EBE4D0] shadow-lg px-3.5 py-2.5 text-[12.5px]">
                      <div className="font-bold text-[#181818]">{row.department}</div>
                      <div className="mt-1 space-y-0.5 text-[#555248] tabular-nums">
                        <div>Attrition Rate: <strong className="text-[#181818]">{row.attritionRate}%</strong></div>
                        <div>Exits: <strong className="text-[#181818]">{row.exits}</strong> of {row.headcount} staff</div>
                        <div>Avg Leaver Tenure: <strong className="text-[#181818]">{row.avgTenureLeavers} yrs</strong></div>
                      </div>
                    </div>
                  );
                }}
              />
              <Bar dataKey="attritionRate" radius={[6, 6, 0, 0]} maxBarSize={42}>
                {data.map((entry, idx) => (
                  <Cell key={entry.department} fill={getBarColor(entry.attritionRate, idx)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export function VoluntaryInvoluntaryDonut({ metrics }: CoreChartsProps) {
  const activeSlices = metrics.exitTypeSplit.filter((s) => s.value > 0);
  const colors: Record<string, string> = {
    Voluntary: PALETTE.yellow,
    Involuntary: PALETTE.grey,
  };

  return (
    <div className="card-surface card-surface-interactive rounded-2xl p-5 sm:p-6 flex flex-col min-w-0">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
        <div>
          <h3 className="font-display text-[15.5px] font-bold text-[#181818]">
            Voluntary vs. Involuntary Exits
          </h3>
          <p className="text-[12.5px] text-[#6E6D68] mt-0.5">
            Share of total departures by separation category
          </p>
        </div>
        <span className="text-[12px] font-semibold text-[#181818] bg-[#FFF4C2] px-2.5 py-1 rounded-lg tabular-nums whitespace-nowrap">
          {metrics.totalExits} total exits
        </span>
      </div>

      {metrics.totalExits === 0 ? (
        <EmptyChartState message="Zero exits in the selected cohort. Reset filters to inspect voluntary vs. involuntary splits." />
      ) : (
        <div className="flex flex-col sm:flex-row items-center gap-5 flex-1">
          <div className="relative h-[220px] w-full sm:w-1/2 min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={activeSlices}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={86}
                  paddingAngle={activeSlices.length > 1 ? 3 : 0}
                  stroke="none"
                >
                  {activeSlices.map((entry) => (
                    <Cell key={entry.name} fill={colors[entry.name] ?? PALETTE.yellow} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const row = payload[0].payload;
                    return (
                      <div className="rounded-xl bg-[#FFFFFF] border border-[#EBE4D0] shadow-lg px-3.5 py-2 text-[12.5px] tabular-nums">
                        <div className="font-bold text-[#181818]">{row.name} Exits</div>
                        <div className="text-[#555248] mt-0.5">
                          {row.value} employees ({row.percentage}%)
                        </div>
                      </div>
                    );
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-display text-2xl font-bold text-[#181818] tabular-nums">
                {metrics.voluntarySharePct}%
              </span>
              <span className="text-[11px] font-medium text-[#6E6D68]">Voluntary</span>
            </div>
          </div>

          <div className="w-full sm:w-1/2 space-y-3">
            {metrics.exitTypeSplit.map((slice) => (
              <div
                key={slice.name}
                className="rounded-xl bg-[#FFFDF5] border border-[#EBE4D0] px-3.5 py-3 flex items-center justify-between transition-colors hover:border-[#E2D3A0]"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-3 w-3 rounded-sm shrink-0"
                    style={{ backgroundColor: colors[slice.name] }}
                    aria-hidden="true"
                  />
                  <div>
                    <div className="text-[13px] font-bold text-[#181818]">{slice.name}</div>
                    <div className="text-[11.5px] text-[#6E6D68]">
                      {slice.name === 'Voluntary' ? 'Employee-initiated' : 'Employer-initiated'}
                    </div>
                  </div>
                </div>
                <div className="text-right tabular-nums">
                  <div className="text-[14px] font-bold text-[#181818]">{slice.value}</div>
                  <div className="text-[11.5px] text-[#6E6D68]">{slice.percentage}%</div>
                </div>
              </div>
            ))}

            {/* Muted green retained workforce indicator */}
            <div className="rounded-xl bg-[#F5F9F6] border border-[#DCE7DF] px-3.5 py-2.5 flex items-center justify-between text-[12px]">
              <span className="inline-flex items-center gap-2 font-medium text-[#2E4D37]">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#5E8C6A] shrink-0" />
                Retained Workforce
              </span>
              <span className="font-bold text-[#181818] tabular-nums">
                {metrics.activeCount.toLocaleString()} active
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function ExitReasonsChart({ metrics }: CoreChartsProps) {
  const data = metrics.exitReasonStats;
  const reasonPalette = [
    PALETTE.orange,
    PALETTE.yellow,
    PALETTE.mutedGreen,
    PALETTE.grey,
    '#D9A418',
    '#8B919A',
    '#7CA486',
  ];

  return (
    <div className="card-surface card-surface-interactive rounded-2xl p-5 sm:p-6 flex flex-col min-w-0">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
        <div>
          <h3 className="font-display text-[15.5px] font-bold text-[#181818]">
            Exit Reasons Breakdown
          </h3>
          <p className="text-[12.5px] text-[#6E6D68] mt-0.5">
            Primary drivers cited across recorded separations
          </p>
        </div>
        {data.length > 0 && (
          <span className="text-[12px] font-semibold text-[#181818] bg-[#FFF4C2] px-2.5 py-1 rounded-lg tabular-nums whitespace-nowrap">
            Top driver: {data[0].percentageOfExits}%
          </span>
        )}
      </div>

      {data.length === 0 ? (
        <EmptyChartState message="No exit reasons to display for the active filter selection." />
      ) : (
        <div className="h-[270px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 4, right: 20, left: 6, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={PALETTE.grid} />
              <XAxis
                type="number"
                allowDecimals={false}
                tick={{ fill: PALETTE.axis, fontSize: 11.5 }}
                axisLine={{ stroke: PALETTE.grid }}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="reason"
                width={150}
                tick={{ fill: '#181818', fontSize: 11.5 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: '#FFF9E2' }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const row = payload[0].payload;
                  return (
                    <div className="rounded-xl bg-[#FFFFFF] border border-[#EBE4D0] shadow-lg px-3.5 py-2.5 text-[12.5px]">
                      <div className="font-bold text-[#181818]">{row.reason}</div>
                      <div className="mt-1 space-y-0.5 text-[#555248] tabular-nums">
                        <div>Exits: <strong className="text-[#181818]">{row.count}</strong> ({row.percentageOfExits}% of exits)</div>
                        <div>Split: {row.voluntaryCount} voluntary · {row.involuntaryCount} involuntary</div>
                        <div>Avg Tenure: <strong className="text-[#181818]">{row.avgTenure} yrs</strong></div>
                      </div>
                    </div>
                  );
                }}
              />
              <Bar dataKey="count" radius={[0, 6, 6, 0]} maxBarSize={24}>
                {data.map((entry, idx) => (
                  <Cell
                    key={entry.reason}
                    fill={reasonPalette[idx % reasonPalette.length]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export function JobLevelAttritionChart({ metrics }: CoreChartsProps) {
  const data = metrics.jobLevelStats;
  const maxRate = data.length > 0 ? Math.max(...data.map((d) => d.attritionRate)) : 0;

  const getLevelColor = (rate: number) => {
    if (rate === maxRate && maxRate > 0) return PALETTE.orange;
    if (rate >= metrics.overallAttritionRate && rate > 0) return PALETTE.yellow;
    if (rate > 0 && rate <= metrics.overallAttritionRate * 0.72) return PALETTE.mutedGreen;
    return PALETTE.grey;
  };

  return (
    <div className="card-surface card-surface-interactive rounded-2xl p-5 sm:p-6 flex flex-col min-w-0">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
        <div>
          <h3 className="font-display text-[15.5px] font-bold text-[#181818]">
            Attrition by Job Level
          </h3>
          <p className="text-[12.5px] text-[#6E6D68] mt-0.5">
            Turnover rate across organizational seniority bands
          </p>
        </div>
        {data.length > 0 && (
          <span className="text-[12px] font-semibold text-[#181818] bg-[#FFF4C2] px-2.5 py-1 rounded-lg tabular-nums whitespace-nowrap">
            {data.length} level{data.length > 1 ? 's' : ''}
          </span>
        )}
      </div>

      {data.length === 0 ? (
        <EmptyChartState message="No job level records match the current filters." />
      ) : (
        <div className="h-[270px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 16 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={PALETTE.grid} />
              <XAxis
                dataKey="jobLevel"
                tick={{ fill: PALETTE.axis, fontSize: 11 }}
                axisLine={{ stroke: PALETTE.grid }}
                tickLine={false}
                interval={0}
                angle={data.length > 4 ? -14 : 0}
                textAnchor={data.length > 4 ? 'end' : 'middle'}
                height={data.length > 4 ? 42 : 30}
              />
              <YAxis
                tickFormatter={(v) => `${v}%`}
                tick={{ fill: PALETTE.axis, fontSize: 11.5 }}
                axisLine={false}
                tickLine={false}
                width={44}
              />
              <Tooltip
                cursor={{ fill: '#FFF9E2' }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const row = payload[0].payload;
                  return (
                    <div className="rounded-xl bg-[#FFFFFF] border border-[#EBE4D0] shadow-lg px-3.5 py-2.5 text-[12.5px]">
                      <div className="font-bold text-[#181818]">{row.jobLevel}</div>
                      <div className="mt-1 space-y-0.5 text-[#555248] tabular-nums">
                        <div>Attrition Rate: <strong className="text-[#181818]">{row.attritionRate}%</strong></div>
                        <div>Exits: <strong className="text-[#181818]">{row.exits}</strong> of {row.headcount} employees</div>
                        <div>Avg Leaver Tenure: <strong className="text-[#181818]">{row.avgTenureLeavers} yrs</strong></div>
                      </div>
                    </div>
                  );
                }}
              />
              <Bar dataKey="attritionRate" radius={[6, 6, 0, 0]} maxBarSize={46}>
                {data.map((entry) => (
                  <Cell key={entry.jobLevel} fill={getLevelColor(entry.attritionRate)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
