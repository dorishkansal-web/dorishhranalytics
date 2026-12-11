import { EmployeeRecord } from '../types/hr';

// Deterministic PRNG (Mulberry32) so built-in dataset is consistent across reloads
function createRng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickWeighted<T>(rng: () => number, items: { value: T; weight: number }[]): T {
  const total = items.reduce((sum, item) => sum + item.weight, 0);
  let r = rng() * total;
  for (const item of items) {
    r -= item.weight;
    if (r <= 0) return item.value;
  }
  return items[items.length - 1].value;
}

const FIRST_NAMES = [
  'Aarav', 'Ananya', 'Rohan', 'Priya', 'Vikram', 'Neha', 'Siddharth', 'Kavya',
  'Arjun', 'Meera', 'Karthik', 'Divya', 'Rahul', 'Sneha', 'Aditya', 'Pooja',
  'Nikhil', 'Ishita', 'Varun', 'Shruti', 'Manish', 'Rhea', 'Deepak', 'Tanvi',
  'Gaurav', 'Nandini', 'Pranav', 'Aishwarya', 'Kunal', 'Swati', 'Harsh', 'Ritika',
  'Abhishek', 'Sanya', 'Tarun', 'Bhavna', 'Vivek', 'Simran', 'Yash', 'Kriti'
];

const LAST_NAMES = [
  'Sharma', 'Verma', 'Patel', 'Nair', 'Iyer', 'Mehta', 'Reddy', 'Kapoor',
  'Gupta', 'Joshi', 'Malhotra', 'Kulkarni', 'Rao', 'Bhatia', 'Desai', 'Menon',
  'Saxena', 'Chatterjee', 'Agarwal', 'Bose', 'Chopra', 'Sinha', 'Jain', 'Tiwari'
];

const ROLES_BY_DEPT: Record<string, Record<string, string[]>> = {
  Engineering: {
    'Entry (L1-L2)': ['Junior Software Engineer', 'QA Analyst', 'Associate DevOps Engineer'],
    'Mid-Level (L3-L4)': ['Software Engineer II', 'Backend Engineer', 'Frontend Engineer', 'Site Reliability Engineer'],
    'Senior (L5)': ['Senior Software Engineer', 'Staff QA Engineer', 'Senior Data Engineer'],
    'Lead / Manager (L6)': ['Engineering Manager', 'Tech Lead', 'Platform Lead'],
    'Director+ (L7+)': ['Director of Engineering', 'VP Engineering'],
  },
  Sales: {
    'Entry (L1-L2)': ['Sales Development Rep', 'Business Development Associate'],
    'Mid-Level (L3-L4)': ['Account Executive', 'Inside Sales Specialist', 'Channel Partner Rep'],
    'Senior (L5)': ['Senior Account Executive', 'Enterprise Sales Manager'],
    'Lead / Manager (L6)': ['Regional Sales Manager', 'Sales Team Lead'],
    'Director+ (L7+)': ['Director of Sales', 'Head of Revenue'],
  },
  'Customer Success': {
    'Entry (L1-L2)': ['Support Specialist', 'Onboarding Associate'],
    'Mid-Level (L3-L4)': ['Customer Success Manager', 'Technical Account Specialist'],
    'Senior (L5)': ['Senior Customer Success Manager', 'Implementation Lead'],
    'Lead / Manager (L6)': ['Customer Success Lead', 'Support Operations Manager'],
    'Director+ (L7+)': ['Director of Customer Experience'],
  },
  'Product & Design': {
    'Entry (L1-L2)': ['Associate Product Manager', 'Junior UX Designer'],
    'Mid-Level (L3-L4)': ['Product Manager', 'Product Designer', 'UX Researcher'],
    'Senior (L5)': ['Senior Product Manager', 'Lead Product Designer'],
    'Lead / Manager (L6)': ['Group Product Manager', 'Design Manager'],
    'Director+ (L7+)': ['Director of Product'],
  },
  Operations: {
    'Entry (L1-L2)': ['Operations Coordinator', 'Procurement Analyst'],
    'Mid-Level (L3-L4)': ['Operations Specialist', 'Supply & Facilities Lead'],
    'Senior (L5)': ['Senior Operations Manager', 'Program Manager'],
    'Lead / Manager (L6)': ['Operations Lead', 'Workplace Strategy Manager'],
    'Director+ (L7+)': ['Director of Operations'],
  },
  'People & HR': {
    'Entry (L1-L2)': ['Talent Coordinator', 'HR Generalist'],
    'Mid-Level (L3-L4)': ['People Partner', 'Technical Recruiter'],
    'Senior (L5)': ['Senior HR Business Partner', 'Compensation Specialist'],
    'Lead / Manager (L6)': ['Talent Acquisition Lead', 'People Operations Manager'],
    'Director+ (L7+)': ['Director of People'],
  },
  Finance: {
    'Entry (L1-L2)': ['Junior Financial Analyst', 'Accounts Executive'],
    'Mid-Level (L3-L4)': ['Financial Analyst', 'Payroll & Compliance Specialist'],
    'Senior (L5)': ['Senior FP&A Analyst', 'Senior Accountant'],
    'Lead / Manager (L6)': ['Finance Controller', 'FP&A Manager'],
    'Director+ (L7+)': ['Director of Finance'],
  },
};

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createBuiltInDataset(): EmployeeRecord[] {
  const rng = createRng(20250401);
  const records: EmployeeRecord[] = [];

  const departments = [
    { value: 'Engineering', weight: 32 },
    { value: 'Sales', weight: 21 },
    { value: 'Customer Success', weight: 15 },
    { value: 'Product & Design', weight: 11 },
    { value: 'Operations', weight: 10 },
    { value: 'Finance', weight: 6 },
    { value: 'People & HR', weight: 5 },
  ];

  const jobLevels = [
    { value: 'Entry (L1-L2)', weight: 24 },
    { value: 'Mid-Level (L3-L4)', weight: 40 },
    { value: 'Senior (L5)', weight: 22 },
    { value: 'Lead / Manager (L6)', weight: 10 },
    { value: 'Director+ (L7+)', weight: 4 },
  ];

  const locations = [
    { value: 'Bengaluru', weight: 36 },
    { value: 'Mumbai', weight: 22 },
    { value: 'Hyderabad', weight: 18 },
    { value: 'Pune', weight: 14 },
    { value: 'Delhi NCR', weight: 10 },
  ];

  const workModes = [
    { value: 'Hybrid', weight: 52 },
    { value: 'Onsite', weight: 28 },
    { value: 'Remote', weight: 20 },
  ];

  // FY 2025-26: 1 April 2025 to 31 March 2026
  const periodStart = new Date(2025, 3, 1).getTime();
  const periodEnd = new Date(2026, 2, 31).getTime();

  const totalEmployees = 480;

  for (let i = 1; i <= totalEmployees; i++) {
    const department = pickWeighted(rng, departments);
    const jobLevel = pickWeighted(rng, jobLevels);
    const location = pickWeighted(rng, locations);
    const workMode =
      department === 'Operations'
        ? pickWeighted(rng, [
            { value: 'Onsite', weight: 65 },
            { value: 'Hybrid', weight: 30 },
            { value: 'Remote', weight: 5 },
          ])
        : pickWeighted(rng, workModes);

    const rolePool = ROLES_BY_DEPT[department]?.[jobLevel] ?? [`${department} Specialist`];
    const jobRole = rolePool[Math.floor(rng() * rolePool.length)];

    const firstName = FIRST_NAMES[Math.floor(rng() * FIRST_NAMES.length)];
    const lastName = LAST_NAMES[Math.floor(rng() * LAST_NAMES.length)];
    const employeeName = `${firstName} ${lastName}`;
    const employeeId = `EMP-${String(1000 + i)}`;

    // Realistic tenure based on level
    let baseTenure = 1.2 + rng() * 3.8;
    if (jobLevel === 'Entry (L1-L2)') baseTenure = 0.4 + rng() * 2.1;
    if (jobLevel === 'Mid-Level (L3-L4)') baseTenure = 0.8 + rng() * 3.6;
    if (jobLevel === 'Senior (L5)') baseTenure = 2.0 + rng() * 5.0;
    if (jobLevel === 'Lead / Manager (L6)') baseTenure = 3.0 + rng() * 6.0;
    if (jobLevel === 'Director+ (L7+)') baseTenure = 4.5 + rng() * 6.5;

    // Realistic attrition propensity modeling
    let attritionProb = 0.11;
    if (department === 'Sales') attritionProb += 0.11;
    else if (department === 'Customer Success') attritionProb += 0.08;
    else if (department === 'Engineering') attritionProb += 0.04;
    else if (department === 'Operations') attritionProb += 0.02;
    else if (department === 'People & HR' || department === 'Finance') attritionProb -= 0.04;

    if (jobLevel === 'Entry (L1-L2)') attritionProb += 0.07;
    else if (jobLevel === 'Mid-Level (L3-L4)') attritionProb += 0.06;
    else if (jobLevel === 'Senior (L5)') attritionProb -= 0.02;
    else if (jobLevel === 'Lead / Manager (L6)' || jobLevel === 'Director+ (L7+)') attritionProb -= 0.06;

    if (workMode === 'Onsite') attritionProb += 0.04;
    else if (workMode === 'Remote') attritionProb += 0.02;

    if (location === 'Mumbai' || location === 'Delhi NCR') attritionProb += 0.025;

    const attrited = rng() < Math.max(0.03, Math.min(0.45, attritionProb));

    let tenureYears = Number(baseTenure.toFixed(1));
    if (attrited) {
      // Leavers skew slightly shorter tenure (early/mid-career mobility)
      tenureYears = Number(Math.max(0.3, tenureYears * (0.48 + rng() * 0.48)).toFixed(1));
    }

    let exitDate = '';
    let exitType: 'Voluntary' | 'Involuntary' | 'Active' = 'Active';
    let exitReason = 'Active';

    if (attrited) {
      // Slight seasonal spike in Q1 (Apr-Jun post-appraisal) and Q4 (Jan-Mar)
      const monthWeights = [
        { value: 3, weight: 12 }, // Apr 2025
        { value: 4, weight: 13 }, // May 2025
        { value: 5, weight: 10 }, // Jun 2025
        { value: 6, weight: 7 },  // Jul 2025
        { value: 7, weight: 6 },  // Aug 2025
        { value: 8, weight: 7 },  // Sep 2025
        { value: 9, weight: 8 },  // Oct 2025
        { value: 10, weight: 7 }, // Nov 2025
        { value: 11, weight: 6 }, // Dec 2025
        { value: 0, weight: 9 },  // Jan 2026
        { value: 1, weight: 8 },  // Feb 2026
        { value: 2, weight: 10 }, // Mar 2026
      ];
      const chosenMonth = pickWeighted(rng, monthWeights);
      const chosenYear = chosenMonth >= 3 ? 2025 : 2026;
      const maxDay = chosenMonth === 1 ? 28 : [3, 5, 8, 10].includes(chosenMonth) ? 30 : 31;
      const day = 1 + Math.floor(rng() * maxDay);
      const exitDt = new Date(chosenYear, chosenMonth, day);
      exitDate = formatDate(exitDt);

      // Voluntary vs Involuntary (~78% Voluntary, ~22% Involuntary)
      const isInvoluntary =
        department === 'Sales'
          ? rng() < 0.28
          : department === 'Operations'
            ? rng() < 0.25
            : rng() < 0.17;

      if (isInvoluntary) {
        exitType = 'Involuntary';
        exitReason = pickWeighted(rng, [
          { value: 'Performance Standards', weight: 58 },
          { value: 'Role Redundancy & Restructuring', weight: 32 },
          { value: 'Policy & Compliance', weight: 10 },
        ]);
      } else {
        exitType = 'Voluntary';
        if (department === 'Engineering' || department === 'Product & Design') {
          exitReason = pickWeighted(rng, [
            { value: 'Compensation & Benefits', weight: 36 },
            { value: 'Career Growth & Promotion', weight: 30 },
            { value: 'Work-Life Balance', weight: 15 },
            { value: 'Manager & Team Culture', weight: 11 },
            { value: 'Relocation / Personal', weight: 8 },
          ]);
        } else if (department === 'Sales' || department === 'Customer Success') {
          exitReason = pickWeighted(rng, [
            { value: 'Compensation & Benefits', weight: 28 },
            { value: 'Work-Life Balance', weight: 27 },
            { value: 'Career Growth & Promotion', weight: 22 },
            { value: 'Manager & Team Culture', weight: 15 },
            { value: 'Relocation / Personal', weight: 8 },
          ]);
        } else {
          exitReason = pickWeighted(rng, [
            { value: 'Career Growth & Promotion', weight: 31 },
            { value: 'Compensation & Benefits', weight: 27 },
            { value: 'Manager & Team Culture', weight: 17 },
            { value: 'Work-Life Balance', weight: 15 },
            { value: 'Relocation / Personal', weight: 10 },
          ]);
        }
      }
    }

    const refTime = attrited && exitDate ? new Date(exitDate).getTime() : periodEnd;
    const hireTime = Math.min(periodStart - 30 * 86400000, refTime - tenureYears * 365.25 * 86400000);
    const hireDate = formatDate(new Date(hireTime));

    const salaryBaseByLevel: Record<string, number> = {
      'Entry (L1-L2)': 650000,
      'Mid-Level (L3-L4)': 1350000,
      'Senior (L5)': 2400000,
      'Lead / Manager (L6)': 3600000,
      'Director+ (L7+)': 5400000,
    };
    const salaryMult = department === 'Engineering' || department === 'Product & Design' ? 1.18 : department === 'Sales' ? 1.05 : 0.95;
    const annualSalary = Math.round((salaryBaseByLevel[jobLevel] ?? 1200000) * salaryMult * (0.88 + rng() * 0.28));

    const performanceRating = attrited && exitType === 'Involuntary'
      ? Number((1.8 + rng() * 1.1).toFixed(1))
      : Number((2.8 + rng() * 2.1).toFixed(1));

    const engagementScore = attrited
      ? Math.round(38 + rng() * 34)
      : Math.round(62 + rng() * 33);

    records.push({
      employeeId,
      employeeName,
      department,
      jobLevel,
      jobRole,
      location,
      workMode,
      status: attrited ? 'Exited' : 'Active',
      attrited,
      exitType,
      exitReason,
      tenureYears,
      hireDate,
      exitDate,
      annualSalary,
      performanceRating,
      engagementScore,
    });
  }

  return records;
}
