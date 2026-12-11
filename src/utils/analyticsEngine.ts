import {
  DashboardMetrics,
  DepartmentStat,
  DimensionStat,
  EmployeeRecord,
  ExitReasonStat,
  ExitTypeSlice,
  FilterOptions,
  FilterState,
  JobLevelStat,
  MonthlyTrendPoint,
  PriorityRecommendation,
  StorytellingNarrative,
  TenureBandStat,
} from '../types/hr';

const JOB_LEVEL_ORDER = [
  'Entry (L1-L2)',
  'Mid-Level (L3-L4)',
  'Senior (L5)',
  'Lead / Manager (L6)',
  'Director+ (L7+)',
];

export function extractFilterOptions(records: EmployeeRecord[]): FilterOptions {
  const deptSet = new Set<string>();
  const levelSet = new Set<string>();
  const locSet = new Set<string>();
  const modeSet = new Set<string>();

  for (const r of records) {
    if (r.department) deptSet.add(r.department);
    if (r.jobLevel) levelSet.add(r.jobLevel);
    if (r.location) locSet.add(r.location);
    if (r.workMode) modeSet.add(r.workMode);
  }

  const departments = Array.from(deptSet).sort();
  const jobLevels = Array.from(levelSet).sort((a, b) => {
    const idxA = JOB_LEVEL_ORDER.indexOf(a);
    const idxB = JOB_LEVEL_ORDER.indexOf(b);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return a.localeCompare(b);
  });
  const locations = Array.from(locSet).sort();
  const workModes = Array.from(modeSet).sort();

  return { departments, jobLevels, locations, workModes };
}

export interface FilteredSlice {
  /** All workforce records matching structural filters (Department, Job Level, Location, Work Mode, Search) */
  cohortRecords: EmployeeRecord[];
  /** Exits within cohortRecords that also match Exit Type filter */
  matchingExits: EmployeeRecord[];
  /** Records visible in the data table (filtered by Exit Type too when Exit Type != 'All') */
  tableRecords: EmployeeRecord[];
}

export function applyFilters(records: EmployeeRecord[], filters: FilterState): FilteredSlice {
  const q = filters.searchQuery.trim().toLowerCase();

  const cohortRecords = records.filter((r) => {
    if (filters.department !== 'All' && r.department !== filters.department) return false;
    if (filters.jobLevel !== 'All' && r.jobLevel !== filters.jobLevel) return false;
    if (filters.location !== 'All' && r.location !== filters.location) return false;
    if (filters.workMode !== 'All' && r.workMode !== filters.workMode) return false;
    if (q) {
      const hay = `${r.employeeId} ${r.employeeName} ${r.department} ${r.jobLevel} ${r.jobRole} ${r.location} ${r.workMode} ${r.exitReason} ${r.exitType}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const matchingExits = cohortRecords.filter((r) => {
    if (!r.attrited) return false;
    if (filters.exitType !== 'All' && r.exitType !== filters.exitType) return false;
    return true;
  });

  const tableRecords =
    filters.exitType === 'All'
      ? cohortRecords
      : cohortRecords.filter((r) => r.attrited && r.exitType === filters.exitType);

  return { cohortRecords, matchingExits, tableRecords };
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function computeDashboardMetrics(slice: FilteredSlice, filters: FilterState): DashboardMetrics {
  const { cohortRecords, matchingExits } = slice;
  const totalHeadcount = cohortRecords.length;
  const activeEmployees = cohortRecords.filter((r) => !r.attrited);
  const activeCount = activeEmployees.length;
  const totalExits = matchingExits.length;

  const overallAttritionRate = totalHeadcount > 0 ? Number(((totalExits / totalHeadcount) * 100).toFixed(1)) : 0;

  const leaverTenures = matchingExits.map((r) => r.tenureYears);
  const avgTenureLeavers =
    leaverTenures.length > 0
      ? Number((leaverTenures.reduce((a, b) => a + b, 0) / leaverTenures.length).toFixed(1))
      : 0;
  const medianTenureLeavers = Number(median(leaverTenures).toFixed(1));

  const activeTenures = activeEmployees.map((r) => r.tenureYears);
  const avgTenureActive =
    activeTenures.length > 0
      ? Number((activeTenures.reduce((a, b) => a + b, 0) / activeTenures.length).toFixed(1))
      : 0;

  const voluntaryCount = matchingExits.filter((r) => r.exitType === 'Voluntary').length;
  const involuntaryCount = matchingExits.filter((r) => r.exitType === 'Involuntary').length;
  const voluntarySharePct = totalExits > 0 ? Number(((voluntaryCount / totalExits) * 100).toFixed(1)) : 0;
  const involuntarySharePct = totalExits > 0 ? Number(((involuntaryCount / totalExits) * 100).toFixed(1)) : 0;

  const earlyTenureExitsCount = matchingExits.filter((r) => r.tenureYears < 1.5).length;
  const earlyTenureExitsPct = totalExits > 0 ? Number(((earlyTenureExitsCount / totalExits) * 100).toFixed(1)) : 0;

  const isExitMatched = (r: EmployeeRecord) =>
    r.attrited && (filters.exitType === 'All' || r.exitType === filters.exitType);

  // Department-wise stats
  const deptMap = new Map<string, EmployeeRecord[]>();
  for (const r of cohortRecords) {
    const list = deptMap.get(r.department) ?? [];
    list.push(r);
    deptMap.set(r.department, list);
  }
  const departmentStats: DepartmentStat[] = Array.from(deptMap.entries())
    .map(([department, list]) => {
      const exitsList = list.filter(isExitMatched);
      const vol = exitsList.filter((e) => e.exitType === 'Voluntary').length;
      const invol = exitsList.filter((e) => e.exitType === 'Involuntary').length;
      const avgT =
        exitsList.length > 0
          ? Number((exitsList.reduce((s, e) => s + e.tenureYears, 0) / exitsList.length).toFixed(1))
          : 0;
      return {
        department,
        headcount: list.length,
        active: list.filter((e) => !e.attrited).length,
        exits: exitsList.length,
        voluntaryExits: vol,
        involuntaryExits: invol,
        attritionRate: list.length > 0 ? Number(((exitsList.length / list.length) * 100).toFixed(1)) : 0,
        avgTenureLeavers: avgT,
      };
    })
    .sort((a, b) => b.attritionRate - a.attritionRate || b.exits - a.exits);

  // Exit type donut
  const exitTypeSplit: ExitTypeSlice[] = [
    { name: 'Voluntary', value: voluntaryCount, percentage: voluntarySharePct },
    { name: 'Involuntary', value: involuntaryCount, percentage: involuntarySharePct },
  ];

  // Exit reasons horizontal bar
  const reasonMap = new Map<string, EmployeeRecord[]>();
  for (const r of matchingExits) {
    const reason = r.exitReason || 'Not Specified';
    const list = reasonMap.get(reason) ?? [];
    list.push(r);
    reasonMap.set(reason, list);
  }
  const exitReasonStats: ExitReasonStat[] = Array.from(reasonMap.entries())
    .map(([reason, list]) => ({
      reason,
      count: list.length,
      percentageOfExits: totalExits > 0 ? Number(((list.length / totalExits) * 100).toFixed(1)) : 0,
      voluntaryCount: list.filter((e) => e.exitType === 'Voluntary').length,
      involuntaryCount: list.filter((e) => e.exitType === 'Involuntary').length,
      avgTenure: Number((list.reduce((s, e) => s + e.tenureYears, 0) / list.length).toFixed(1)),
    }))
    .sort((a, b) => b.count - a.count);

  // Job level attrition
  const levelMap = new Map<string, EmployeeRecord[]>();
  for (const r of cohortRecords) {
    const list = levelMap.get(r.jobLevel) ?? [];
    list.push(r);
    levelMap.set(r.jobLevel, list);
  }
  const jobLevelStats: JobLevelStat[] = Array.from(levelMap.entries())
    .map(([jobLevel, list]) => {
      const exitsList = list.filter(isExitMatched);
      return {
        jobLevel,
        headcount: list.length,
        exits: exitsList.length,
        attritionRate: list.length > 0 ? Number(((exitsList.length / list.length) * 100).toFixed(1)) : 0,
        avgTenureLeavers:
          exitsList.length > 0
            ? Number((exitsList.reduce((s, e) => s + e.tenureYears, 0) / exitsList.length).toFixed(1))
            : 0,
      };
    })
    .sort((a, b) => {
      const idxA = JOB_LEVEL_ORDER.indexOf(a.jobLevel);
      const idxB = JOB_LEVEL_ORDER.indexOf(b.jobLevel);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return b.attritionRate - a.attritionRate;
    });

  // Location & Work Mode stats
  const buildDimStats = (getter: (r: EmployeeRecord) => string): DimensionStat[] => {
    const map = new Map<string, EmployeeRecord[]>();
    for (const r of cohortRecords) {
      const key = getter(r);
      const list = map.get(key) ?? [];
      list.push(r);
      map.set(key, list);
    }
    return Array.from(map.entries())
      .map(([label, list]) => {
        const exitsList = list.filter(isExitMatched);
        return {
          label,
          headcount: list.length,
          exits: exitsList.length,
          attritionRate: list.length > 0 ? Number(((exitsList.length / list.length) * 100).toFixed(1)) : 0,
          avgTenureLeavers:
            exitsList.length > 0
              ? Number((exitsList.reduce((s, e) => s + e.tenureYears, 0) / exitsList.length).toFixed(1))
              : 0,
        };
      })
      .sort((a, b) => b.attritionRate - a.attritionRate);
  };

  const locationStats = buildDimStats((r) => r.location);
  const workModeStats = buildDimStats((r) => r.workMode);

  // Monthly Trend from exit dates
  const monthMap = new Map<string, { voluntary: number; involuntary: number }>();
  const fmtMonth = new Intl.DateTimeFormat('en-US', { month: 'short', year: '2-digit' });
  for (const r of matchingExits) {
    if (!r.exitDate || !/^\d{4}-\d{2}/.test(r.exitDate)) continue;
    const monthKey = r.exitDate.slice(0, 7);
    const entry = monthMap.get(monthKey) ?? { voluntary: 0, involuntary: 0 };
    if (r.exitType === 'Involuntary') entry.involuntary += 1;
    else entry.voluntary += 1;
    monthMap.set(monthKey, entry);
  }
  const monthlyTrend: MonthlyTrendPoint[] = Array.from(monthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([monthKey, counts]) => {
      const [y, m] = monthKey.split('-').map(Number);
      const dt = new Date(y, m - 1, 1);
      return {
        monthKey,
        monthLabel: Number.isNaN(dt.getTime()) ? monthKey : fmtMonth.format(dt),
        exits: counts.voluntary + counts.involuntary,
        voluntary: counts.voluntary,
        involuntary: counts.involuntary,
      };
    });

  // Tenure bands
  const bandDefs = [
    { label: '< 1 yr', min: 0, max: 1 },
    { label: '1–2 yrs', min: 1, max: 2 },
    { label: '2–4 yrs', min: 2, max: 4 },
    { label: '4+ yrs', min: 4, max: Infinity },
  ];
  const tenureBands: TenureBandStat[] = bandDefs.map((b) => {
    const inBand = cohortRecords.filter((r) => r.tenureYears >= b.min && r.tenureYears < b.max);
    const exitsInBand = inBand.filter(isExitMatched);
    return {
      band: b.label,
      headcount: inBand.length,
      exits: exitsInBand.length,
      attritionRate: inBand.length > 0 ? Number(((exitsInBand.length / inBand.length) * 100).toFixed(1)) : 0,
      shareOfExits: totalExits > 0 ? Number(((exitsInBand.length / totalExits) * 100).toFixed(1)) : 0,
    };
  });

  return {
    totalHeadcount,
    activeCount,
    totalExits,
    overallAttritionRate,
    avgTenureLeavers,
    medianTenureLeavers,
    avgTenureActive,
    voluntaryCount,
    involuntaryCount,
    voluntarySharePct,
    involuntarySharePct,
    earlyTenureExitsCount,
    earlyTenureExitsPct,
    departmentStats,
    exitTypeSplit,
    exitReasonStats,
    jobLevelStats,
    locationStats,
    workModeStats,
    monthlyTrend,
    tenureBands,
  };
}

function describeActiveScope(filters: FilterState): string {
  const parts: string[] = [];
  if (filters.department !== 'All') parts.push(filters.department);
  if (filters.jobLevel !== 'All') parts.push(filters.jobLevel);
  if (filters.location !== 'All') parts.push(filters.location);
  if (filters.workMode !== 'All') parts.push(`${filters.workMode} staff`);
  if (filters.exitType !== 'All') parts.push(`${filters.exitType.toLowerCase()} exits`);
  if (parts.length === 0) return 'across the entire organization';
  return `within the filtered cohort (${parts.join(' · ')})`;
}

export function generateStorytelling(
  metrics: DashboardMetrics,
  filters: FilterState,
  reportingPeriod: string
): StorytellingNarrative {
  const scopeDesc = describeActiveScope(filters);

  if (metrics.totalHeadcount === 0) {
    return {
      headline: 'No employee records match the selected filters.',
      context: `No workforce records were found ${scopeDesc} for ${reportingPeriod}.`,
      insight: 'Try clearing one or more active filters or clearing the search query to inspect workforce attrition patterns.',
      action: 'Reset filters to restore the full organizational baseline and identify retention priorities.',
      evidencePoints: [
        { label: 'Matched Headcount', value: '0' },
        { label: 'Matched Exits', value: '0' },
      ],
    };
  }

  if (metrics.totalExits === 0) {
    return {
      headline: `Zero employee exits recorded ${scopeDesc} across ${metrics.totalHeadcount} employees.`,
      context: `During ${reportingPeriod}, the selected cohort of ${metrics.totalHeadcount} employees experienced 0% attrition, retaining 100% of its workforce.`,
      insight: `Average tenure among active employees in this cohort stands at ${metrics.avgTenureActive} years, indicating stable retention under current conditions.`,
      action: 'Document engagement and management practices in this cohort as an internal benchmark for higher-attrition business units.',
      evidencePoints: [
        { label: 'Cohort Headcount', value: String(metrics.totalHeadcount) },
        { label: 'Attrition Rate', value: '0.0%' },
        { label: 'Avg Active Tenure', value: `${metrics.avgTenureActive} yrs` },
      ],
    };
  }

  const topDept = metrics.departmentStats[0];
  const topReason = metrics.exitReasonStats[0];
  const secondReason = metrics.exitReasonStats[1];
  const topLevel = [...metrics.jobLevelStats].sort((a, b) => b.attritionRate - a.attritionRate)[0];
  const topWorkMode = metrics.workModeStats[0];
  const topLocation = metrics.locationStats[0];
  const peakMonth =
    metrics.monthlyTrend.length > 0
      ? [...metrics.monthlyTrend].sort((a, b) => b.exits - a.exits)[0]
      : null;

  const isRegrettableDominant = metrics.voluntarySharePct >= 65;

  const headline =
    filters.department === 'All' && topDept
      ? `${topDept.department} leads workforce turnover at ${topDept.attritionRate}%, with ${topReason ? topReason.reason.toLowerCase() : 'regrettable departures'} driving ${topReason ? `${topReason.percentageOfExits}%` : 'most'} of exits.`
      : `${metrics.overallAttritionRate}% attrition ${scopeDesc}, led by ${topReason ? topReason.reason : 'voluntary departures'} (${topReason ? `${topReason.percentageOfExits}%` : ''}).`;

  const context = `During ${reportingPeriod}, ${metrics.totalExits} out of ${metrics.totalHeadcount} employees left ${scopeDesc}, resulting in an overall attrition rate of ${metrics.overallAttritionRate}%. ${
    filters.exitType === 'All'
      ? `Voluntary resignations accounted for ${metrics.voluntarySharePct}% of all departures (${metrics.voluntaryCount} employees), while involuntary exits made up ${metrics.involuntarySharePct}% (${metrics.involuntaryCount} employees). `
      : `All ${metrics.totalExits} analyzed departures in this view are ${filters.exitType.toLowerCase()} exits. `
  }Leavers departed after an average tenure of ${metrics.avgTenureLeavers} years (median ${metrics.medianTenureLeavers} years), compared to ${metrics.avgTenureActive} years among active staff.`;

  const patternBits: string[] = [];
  if (topDept && metrics.departmentStats.length > 1) {
    patternBits.push(
      `${topDept.department} carries the highest attrition rate at ${topDept.attritionRate}% (${topDept.exits} exits out of ${topDept.headcount} staff)`
    );
  }
  if (topLevel && metrics.jobLevelStats.length > 1) {
    patternBits.push(
      `${topLevel.jobLevel} employees show the highest level turnover at ${topLevel.attritionRate}% (${topLevel.exits} exits)`
    );
  }
  if (topReason) {
    const secondClause = secondReason
      ? `, followed by ${secondReason.reason} (${secondReason.percentageOfExits}%, ${secondReason.count} exits)`
      : '';
    patternBits.push(
      `the primary exit driver is ${topReason.reason} at ${topReason.percentageOfExits}% (${topReason.count} exits)${secondClause}`
    );
  }
  if (metrics.earlyTenureExitsPct >= 25) {
    patternBits.push(
      `${metrics.earlyTenureExitsPct}% of leavers (${metrics.earlyTenureExitsCount} employees) exited before reaching 1.5 years of tenure`
    );
  }
  if (topWorkMode && metrics.workModeStats.length > 1) {
    patternBits.push(
      `${topWorkMode.label} employees exited at ${topWorkMode.attritionRate}%, outpacing other work arrangements`
    );
  }
  if (peakMonth) {
    patternBits.push(`monthly departures peaked in ${peakMonth.monthLabel} (${peakMonth.exits} exits)`);
  }

  const insight =
    patternBits.length > 0
      ? `The data reveals clear concentration: ${patternBits[0]}${patternBits
          .slice(1)
          .map((b, i) => (i === patternBits.length - 2 ? `; additionally, ${b}` : `; ${b}`))
          .join('')}.`
      : `Departures average ${metrics.avgTenureLeavers} years of tenure in ${topLocation ? topLocation.label : 'the selected cohort'}.`;

  let action = '';
  const topReasonLower = (topReason?.reason ?? '').toLowerCase();
  if (topReasonLower.includes('compensation')) {
    action = `Prioritize a targeted market-benchmarking and pay-equity review for ${
      topDept ? topDept.department : 'high-attrition teams'
    }${topLevel ? ` at the ${topLevel.jobLevel} band` : ''}, pairing selective retention adjustments with transparent variable-pay criteria before the next appraisal cycle.`;
  } else if (topReasonLower.includes('career') || topReasonLower.includes('growth')) {
    action = `Establish visible 12-month internal mobility and promotion pathways for ${
      topLevel ? topLevel.jobLevel : 'mid-career'
    } talent in ${topDept ? topDept.department : 'key departments'}, backed by quarterly career-progression check-ins.`;
  } else if (topReasonLower.includes('work-life') || topReasonLower.includes('balance')) {
    action = `Audit workload distribution, quota/sprint pacing, and shift/on-call scheduling in ${
      topDept ? topDept.department : 'affected teams'
    }, and institute manager-level burnout guardrails alongside flexible recovery policies.`;
  } else if (topReasonLower.includes('manager') || topReasonLower.includes('culture')) {
    action = `Deploy skip-level listening sessions and upward manager feedback in ${
      topDept ? topDept.department : 'high-turnover teams'
    }, pairing managers showing elevated team attrition with structured leadership coaching.`;
  } else if (!isRegrettableDominant && filters.exitType !== 'Voluntary') {
    action = `Review hiring-bar calibration, role-expectation clarity, and 90-day performance enablement in ${
      topDept ? topDept.department : 'affected units'
    } to reduce avoidable involuntary separations.`;
  } else {
    action = `Focus retention interventions on ${
      topDept ? topDept.department : 'the highest-attrition segment'
    } and early-tenure employees (<1.5 years), combining structured 30/60/90-day stay interviews with targeted total-rewards alignment.`;
  }

  const evidencePoints = [
    { label: 'Top Attrition Dept', value: topDept ? `${topDept.department} (${topDept.attritionRate}%)` : '—' },
    { label: 'Leading Exit Reason', value: topReason ? `${topReason.reason} (${topReason.percentageOfExits}%)` : '—' },
    { label: 'Highest-Risk Level', value: topLevel ? `${topLevel.jobLevel} (${topLevel.attritionRate}%)` : '—' },
    { label: 'Early Tenure (<1.5y)', value: `${metrics.earlyTenureExitsPct}% of exits` },
  ];

  return {
    headline,
    context,
    insight,
    action,
    evidencePoints,
  };
}

export function generateRecommendations(
  metrics: DashboardMetrics,
  filters: FilterState
): PriorityRecommendation[] {
  if (metrics.totalExits === 0) {
    return [
      {
        rank: 1,
        priorityLabel: 'Priority 01 · Benchmark & Sustain',
        title: 'Codify Retention Practices in Zero-Attrition Cohort',
        targetSegment: filters.department !== 'All' ? filters.department : 'Selected Cohort',
        dataEvidence: `0 exits observed across ${metrics.totalHeadcount} employees with an average active tenure of ${metrics.avgTenureActive} years.`,
        suggestedActions: [
          'Capture manager cadence and onboarding practices from this cohort as an internal playbook.',
          'Run lightweight quarterly pulse checks to detect emerging engagement drift early.',
        ],
        successKpis: [
          {
            metric: 'Annualized Cohort Retention',
            baseline: '100.0%',
            target: '≥ 95.0%',
            timeline: 'Next 2 quarters',
          },
        ],
      },
    ];
  }

  const recommendations: PriorityRecommendation[] = [];
  const topDept = metrics.departmentStats[0];
  const topReason = metrics.exitReasonStats[0];
  const secondReason = metrics.exitReasonStats[1];
  const topLevel = [...metrics.jobLevelStats].sort((a, b) => b.attritionRate - a.attritionRate)[0];
  const topWorkMode = metrics.workModeStats[0];

  // Recommendation 1: Address top exit reason in top affected cohort
  if (topReason) {
    const rLower = topReason.reason.toLowerCase();
    const targetRate = Math.max(2, Number((metrics.overallAttritionRate * 0.72).toFixed(1)));
    const reasonShareTarget = Math.max(10, Number((topReason.percentageOfExits * 0.65).toFixed(1)));

    let title = `Mitigate ${topReason.reason} Exits`;
    let actions = [
      `Conduct structured stay interviews with high-performing employees in ${topDept ? topDept.department : 'high-risk units'}.`,
      `Address root drivers of ${topReason.reason.toLowerCase()} through targeted policy and manager action plans.`,
      `Track monthly exit-interview sentiment to validate intervention impact.`,
    ];

    if (rLower.includes('compensation')) {
      title = 'Close Market Pay Gaps in High-Attrition Bands';
      actions = [
        `Run a P50/P75 external compensation benchmark across ${topDept ? topDept.department : 'priority departments'}${topLevel ? ` focusing on ${topLevel.jobLevel}` : ''}.`,
        'Deploy off-cycle equity and retention adjustments for critical-skill roles with >1.5 years tenure.',
        'Improve total-rewards transparency so employees understand bonus triggers and progression bands.',
      ];
    } else if (rLower.includes('career') || rLower.includes('growth')) {
      title = 'Accelerate Internal Mobility & Career Progression';
      actions = [
        `Launch transparent role-progression rubrics and bi-annual promotion reviews for ${topLevel ? topLevel.jobLevel : 'mid-tier'} talent.`,
        'Mandate quarterly individual development plans (IDPs) and internal-first job posting windows.',
        'Create lateral project rotations and mentorship pairings to reduce stagnation exits.',
      ];
    } else if (rLower.includes('work-life') || rLower.includes('balance')) {
      title = 'Rebalance Workload & Sustainable Pacing';
      actions = [
        `Audit team capacity, overtime, and quota/sprint velocity across ${topDept ? topDept.department : 'affected units'}.`,
        'Introduce predictable workload caps, meeting-free focus blocks, and manager-monitored PTO utilization.',
        'Realign headcount buffers in bottleneck functions before peak seasonal cycles.',
      ];
    } else if (rLower.includes('manager') || rLower.includes('culture')) {
      title = 'Upgrade People-Manager Capability & Team Trust';
      actions = [
        'Introduce upward manager effectiveness surveys and link scores to leadership scorecards.',
        `Provide targeted 1:1 coaching for managers in ${topDept ? topDept.department : 'units'} experiencing elevated voluntary exits.`,
        'Establish confidential skip-level listening circles within 30 days.',
      ];
    } else if (rLower.includes('performance') || rLower.includes('restructur') || rLower.includes('redund')) {
      title = 'Strengthen Role Calibration & Early Enablement';
      actions = [
        'Refine structured hiring scorecards so role expectations match day-to-day performance reality.',
        'Implement structured 30-60-90 day coaching milestones before initiating formal performance separation.',
        'Offer internal redeployment pathways prior to role-redundancy exits.',
      ];
    }

    recommendations.push({
      rank: 1,
      priorityLabel: 'Priority 01 · Primary Exit Driver',
      title,
      targetSegment: `${topReason.reason} (${topReason.count} exits)`,
      dataEvidence: `${topReason.reason} is the #1 exit driver, accounting for ${topReason.percentageOfExits}% of all departures (${topReason.count} of ${metrics.totalExits} exits, avg tenure ${topReason.avgTenure} yrs).`,
      suggestedActions: actions,
      successKpis: [
        {
          metric: `Share of Exits citing ${topReason.reason}`,
          baseline: `${topReason.percentageOfExits}%`,
          target: `≤ ${reasonShareTarget}%`,
          timeline: 'Within 2 quarters',
        },
        {
          metric: 'Cohort Overall Attrition Rate',
          baseline: `${metrics.overallAttritionRate}%`,
          target: `≤ ${targetRate}%`,
          timeline: 'FY 2026–27',
        },
      ],
    });
  }

  // Recommendation 2: Department + Job Level concentration hotspot
  if (topDept) {
    const deptTarget = Math.max(4, Number((topDept.attritionRate * 0.7).toFixed(1)));
    const levelNote = topLevel ? ` and ${topLevel.jobLevel} (${topLevel.attritionRate}% attrition)` : '';
    recommendations.push({
      rank: 2,
      priorityLabel: 'Priority 02 · Departmental Hotspot',
      title: `Stabilize Retention in ${topDept.department}`,
      targetSegment: `${topDept.department}${topLevel ? ` · ${topLevel.jobLevel}` : ''}`,
      dataEvidence: `${topDept.department} recorded ${topDept.attritionRate}% attrition (${topDept.exits} exits out of ${topDept.headcount} staff, ${topDept.voluntaryExits} voluntary)${levelNote}.`,
      suggestedActions: [
        `Hold a deep-dive retention review with ${topDept.department} leadership to address team-level friction points.`,
        `Prioritize stay interviews with high-potential ${topLevel ? topLevel.jobLevel : 'core'} employees in ${topDept.department}.`,
        secondReason
          ? `Pair department action plan with targeted remedies for ${secondReason.reason.toLowerCase()} (${secondReason.percentageOfExits}% of exits).`
          : `Benchmark ${topDept.department} manager span-of-control and onboarding quality against lower-attrition teams.`,
      ],
      successKpis: [
        {
          metric: `${topDept.department} Attrition Rate`,
          baseline: `${topDept.attritionRate}%`,
          target: `≤ ${deptTarget}%`,
          timeline: 'Next 6 months',
        },
        {
          metric: 'Stay Interview Completion Rate',
          baseline: '0% tracked',
          target: '≥ 90% of key talent',
          timeline: 'Within 60 days',
        },
      ],
    });
  }

  // Recommendation 3: Early-tenure or Work Mode / Voluntary-Involuntary balance
  if (metrics.earlyTenureExitsPct >= 25) {
    const earlyTarget = Math.max(10, Number((metrics.earlyTenureExitsPct * 0.6).toFixed(1)));
    recommendations.push({
      rank: 3,
      priorityLabel: 'Priority 03 · Early-Tenure Retention',
      title: 'Redesign 90-Day Onboarding & First-Year Check-Ins',
      targetSegment: `Employees < 1.5 Years Tenure (${metrics.earlyTenureExitsCount} exits)`,
      dataEvidence: `${metrics.earlyTenureExitsPct}% of all leavers (${metrics.earlyTenureExitsCount} employees) departed within 1.5 years of joining (overall leaver avg tenure: ${metrics.avgTenureLeavers} yrs).`,
      suggestedActions: [
        'Standardize buddy assignments, role clarity charters, and 30/60/90-day onboarding milestones.',
        'Automate Day-45 and Day-120 HR pulse check-ins to surface early role mismatch before resignation.',
        'Align recruiting job descriptions with actual day-to-day team expectations.',
      ],
      successKpis: [
        {
          metric: 'Early-Tenure Share of Exits (<1.5 yrs)',
          baseline: `${metrics.earlyTenureExitsPct}%`,
          target: `≤ ${earlyTarget}%`,
          timeline: 'Next 2 quarters',
        },
        {
          metric: 'Average Tenure of Leavers',
          baseline: `${metrics.avgTenureLeavers} yrs`,
          target: `≥ ${Number((metrics.avgTenureLeavers + 0.6).toFixed(1))} yrs`,
          timeline: 'FY 2026–27',
        },
      ],
    });
  } else if (topWorkMode) {
    const modeTarget = Math.max(4, Number((topWorkMode.attritionRate * 0.72).toFixed(1)));
    recommendations.push({
      rank: 3,
      priorityLabel: 'Priority 03 · Work Arrangement Alignment',
      title: `Strengthen Engagement for ${topWorkMode.label} Employees`,
      targetSegment: `${topWorkMode.label} Workforce (${topWorkMode.headcount} staff)`,
      dataEvidence: `${topWorkMode.label} staff show ${topWorkMode.attritionRate}% attrition (${topWorkMode.exits} exits), the highest among work arrangements in this cohort.`,
      suggestedActions: [
        `Audit commuting/flexibility pain points or connection gaps specific to ${topWorkMode.label} staff.`,
        'Ensure equitable visibility for recognition, mentorship, and promotion reviews across all work modes.',
        'Pilot structured quarterly team connection days and manager hybrid-leadership playbooks.',
      ],
      successKpis: [
        {
          metric: `${topWorkMode.label} Attrition Rate`,
          baseline: `${topWorkMode.attritionRate}%`,
          target: `≤ ${modeTarget}%`,
          timeline: 'Next 2 quarters',
        },
        {
          metric: 'Voluntary Attrition Share',
          baseline: `${metrics.voluntarySharePct}%`,
          target: `≤ ${Math.max(45, Number((metrics.voluntarySharePct - 8).toFixed(1)))}%`,
          timeline: 'FY 2026–27',
        },
      ],
    });
  }

  return recommendations.slice(0, 3);
}
