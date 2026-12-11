export type ExitType = 'Voluntary' | 'Involuntary' | 'Active';

export interface EmployeeRecord {
  employeeId: string;
  employeeName: string;
  department: string;
  jobLevel: string;
  jobRole: string;
  location: string;
  workMode: string;
  status: 'Active' | 'Exited';
  attrited: boolean;
  exitType: ExitType;
  exitReason: string;
  tenureYears: number;
  hireDate: string;
  exitDate: string;
  annualSalary?: number;
  performanceRating?: number;
  engagementScore?: number;
  raw?: Record<string, unknown>;
}

export interface FilterState {
  department: string;
  jobLevel: string;
  location: string;
  workMode: string;
  exitType: 'All' | 'Voluntary' | 'Involuntary';
  searchQuery: string;
}

export interface FilterOptions {
  departments: string[];
  jobLevels: string[];
  locations: string[];
  workModes: string[];
}

export interface DepartmentStat {
  department: string;
  headcount: number;
  active: number;
  exits: number;
  voluntaryExits: number;
  involuntaryExits: number;
  attritionRate: number;
  avgTenureLeavers: number;
}

export interface ExitTypeSlice {
  name: 'Voluntary' | 'Involuntary';
  value: number;
  percentage: number;
}

export interface ExitReasonStat {
  reason: string;
  count: number;
  percentageOfExits: number;
  voluntaryCount: number;
  involuntaryCount: number;
  avgTenure: number;
}

export interface JobLevelStat {
  jobLevel: string;
  headcount: number;
  exits: number;
  attritionRate: number;
  avgTenureLeavers: number;
}

export interface DimensionStat {
  label: string;
  headcount: number;
  exits: number;
  attritionRate: number;
  avgTenureLeavers: number;
}

export interface MonthlyTrendPoint {
  monthKey: string;
  monthLabel: string;
  exits: number;
  voluntary: number;
  involuntary: number;
}

export interface TenureBandStat {
  band: string;
  exits: number;
  headcount: number;
  attritionRate: number;
  shareOfExits: number;
}

export interface DashboardMetrics {
  totalHeadcount: number;
  activeCount: number;
  totalExits: number;
  overallAttritionRate: number;
  avgTenureLeavers: number;
  medianTenureLeavers: number;
  avgTenureActive: number;
  voluntaryCount: number;
  involuntaryCount: number;
  voluntarySharePct: number;
  involuntarySharePct: number;
  earlyTenureExitsCount: number;
  earlyTenureExitsPct: number;
  departmentStats: DepartmentStat[];
  exitTypeSplit: ExitTypeSlice[];
  exitReasonStats: ExitReasonStat[];
  jobLevelStats: JobLevelStat[];
  locationStats: DimensionStat[];
  workModeStats: DimensionStat[];
  monthlyTrend: MonthlyTrendPoint[];
  tenureBands: TenureBandStat[];
}

export interface StorytellingNarrative {
  headline: string;
  context: string;
  insight: string;
  action: string;
  evidencePoints: { label: string; value: string }[];
}

export interface SuccessKpi {
  metric: string;
  baseline: string;
  target: string;
  timeline: string;
}

export interface PriorityRecommendation {
  rank: number;
  priorityLabel: string;
  title: string;
  targetSegment: string;
  dataEvidence: string;
  suggestedActions: string[];
  successKpis: SuccessKpi[];
}

export interface DatasetMetadata {
  fileName: string;
  sourceType: 'built-in' | 'uploaded';
  reportingPeriod: string;
  uploadedAt: string;
  rowCount: number;
  detectedColumns: string[];
}

export type SidebarView =
  | 'overview'
  | 'workforce'
  | 'attrition'
  | 'exits'
  | 'recommendations'
  | 'data';
