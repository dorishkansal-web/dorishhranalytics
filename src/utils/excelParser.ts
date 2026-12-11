import * as XLSX from 'xlsx';
import { EmployeeRecord, ExitType } from '../types/hr';

function normalizeHeader(header: string): string {
  return header.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function excelSerialToIsoDate(serial: number): string {
  // Excel epoch starts 1899-12-30
  const utcDays = Math.floor(serial - 25569);
  const utcValue = utcDays * 86400 * 1000;
  const dateInfo = new Date(utcValue);
  if (Number.isNaN(dateInfo.getTime())) return '';
  const y = dateInfo.getUTCFullYear();
  const m = String(dateInfo.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dateInfo.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseCellDate(value: unknown): string {
  if (value === null || value === undefined || value === '') return '';
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    const y = value.getFullYear();
    const m = String(value.getMonth() + 1).padStart(2, '0');
    const d = String(value.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  if (typeof value === 'number' && value > 20000 && value < 80000) {
    return excelSerialToIsoDate(value);
  }
  const str = String(value).trim();
  if (!str || str.toLowerCase() === 'na' || str.toLowerCase() === 'n/a' || str === '-') {
    return '';
  }
  const parsed = new Date(str);
  if (!Number.isNaN(parsed.getTime())) {
    const y = parsed.getFullYear();
    const m = String(parsed.getMonth() + 1).padStart(2, '0');
    const d = String(parsed.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  return str;
}

function parseNumeric(value: unknown): number | undefined {
  if (value === null || value === undefined || value === '') return undefined;
  if (typeof value === 'number') return Number.isFinite(value) ? value : undefined;
  const cleaned = String(value).replace(/[$,₹,\s%]/g, '');
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : undefined;
}

function findColumnKey(normalizedMap: Map<string, string>, candidates: string[]): string | undefined {
  for (const candidate of candidates) {
    if (normalizedMap.has(candidate)) {
      return normalizedMap.get(candidate);
    }
  }
  for (const candidate of candidates) {
    for (const [normKey, rawKey] of normalizedMap.entries()) {
      if (normKey.includes(candidate)) {
        return rawKey;
      }
    }
  }
  return undefined;
}

function parseAttritionFlag(
  attritionRaw: unknown,
  statusRaw: unknown,
  exitTypeRaw: unknown,
  exitReasonRaw: unknown,
  exitDateStr: string
): boolean {
  const val = String(attritionRaw ?? '').trim().toLowerCase();
  if (val) {
    if (['yes', 'y', '1', 'true', 'exited', 'left', 'attrited', 'separated', 'terminated', 'resigned'].includes(val)) {
      return true;
    }
    if (['no', 'n', '0', 'false', 'active', 'employed', 'retained', 'current'].includes(val)) {
      return false;
    }
  }

  const statusVal = String(statusRaw ?? '').trim().toLowerCase();
  if (statusVal) {
    if (['exited', 'left', 'inactive', 'terminated', 'resigned', 'separated', 'attrited'].includes(statusVal)) {
      return true;
    }
    if (['active', 'employed', 'current', 'working'].includes(statusVal)) {
      return false;
    }
  }

  const exitTypeVal = String(exitTypeRaw ?? '').trim().toLowerCase();
  if (exitTypeVal && !['none', 'na', 'n/a', 'active', '-'].includes(exitTypeVal)) {
    return true;
  }

  const exitReasonVal = String(exitReasonRaw ?? '').trim().toLowerCase();
  if (exitReasonVal && !['none', 'na', 'n/a', 'active', '-', 'not applicable'].includes(exitReasonVal)) {
    return true;
  }

  return Boolean(exitDateStr);
}

function inferExitType(attrited: boolean, exitTypeRaw: unknown, exitReason: string): ExitType {
  if (!attrited) return 'Active';
  const val = String(exitTypeRaw ?? '').trim().toLowerCase();
  if (val.includes('involuntary') || val.includes('terminat') || val.includes('layoff') || val.includes('redund') || val.includes('dismiss')) {
    return 'Involuntary';
  }
  if (val.includes('voluntary') || val.includes('resign') || val.includes('quit') || val.includes('retire')) {
    return 'Voluntary';
  }
  const reasonLower = exitReason.toLowerCase();
  if (
    reasonLower.includes('performance') ||
    reasonLower.includes('restructur') ||
    reasonLower.includes('redund') ||
    reasonLower.includes('layoff') ||
    reasonLower.includes('terminat') ||
    reasonLower.includes('policy') ||
    reasonLower.includes('compliance') ||
    reasonLower.includes('dismiss')
  ) {
    return 'Involuntary';
  }
  return 'Voluntary';
}

export interface ParsedDatasetResult {
  records: EmployeeRecord[];
  detectedColumns: string[];
  reportingPeriod: string;
  sheetName: string;
}

export async function parseSpreadsheetFile(file: File): Promise<ParsedDatasetResult> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array', cellDates: true });
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) {
    throw new Error('The uploaded file does not contain any readable worksheets.');
  }

  const sheet = workbook.Sheets[sheetName];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });

  if (!rawRows || rawRows.length === 0) {
    throw new Error('The uploaded file has no data rows. Please check the worksheet and try again.');
  }

  const detectedColumns = Object.keys(rawRows[0]);
  const normalizedMap = new Map<string, string>();
  for (const col of detectedColumns) {
    normalizedMap.set(normalizeHeader(col), col);
  }

  const idKey = findColumnKey(normalizedMap, ['employeeid', 'empid', 'staffid', 'workerid', 'id', 'employeecode']);
  const nameKey = findColumnKey(normalizedMap, ['employeename', 'fullname', 'name', 'staffname']);
  const deptKey = findColumnKey(normalizedMap, ['department', 'dept', 'businessunit', 'division', 'function', 'team']);
  const levelKey = findColumnKey(normalizedMap, ['joblevel', 'level', 'grade', 'band', 'seniority', 'careerlevel']);
  const roleKey = findColumnKey(normalizedMap, ['jobrole', 'role', 'designation', 'title', 'position', 'jobtitle']);
  const locationKey = findColumnKey(normalizedMap, ['location', 'city', 'office', 'site', 'branch', 'region', 'country']);
  const workModeKey = findColumnKey(normalizedMap, ['workmode', 'workarrangement', 'remotestatus', 'workstyle', 'mode', 'workplace']);
  const attritionKey = findColumnKey(normalizedMap, ['attrition', 'attrited', 'isexit', 'exited', 'left', 'turnover', 'separated']);
  const statusKey = findColumnKey(normalizedMap, ['employmentstatus', 'employeestatus', 'status', 'activeinactive']);
  const exitTypeKey = findColumnKey(normalizedMap, ['exittype', 'terminationtype', 'separationtype', 'attritiontype', 'voluntaryinvoluntary']);
  const exitReasonKey = findColumnKey(normalizedMap, ['exitreason', 'leavingreason', 'terminationreason', 'separationreason', 'attritionreason', 'reason']);
  const tenureYearsKey = findColumnKey(normalizedMap, ['tenureyears', 'yearsatcompany', 'tenure', 'yearsofservice', 'serviceyears']);
  const tenureMonthsKey = findColumnKey(normalizedMap, ['tenuremonths', 'monthsatcompany', 'servicemonths']);
  const hireDateKey = findColumnKey(normalizedMap, ['hiredate', 'joiningdate', 'joindate', 'startdate', 'dateofjoining', 'doj']);
  const exitDateKey = findColumnKey(normalizedMap, ['exitdate', 'separationdate', 'terminationdate', 'leavingdate', 'lastworkingday', 'lwd']);
  const salaryKey = findColumnKey(normalizedMap, ['annualsalary', 'salary', 'monthlyincome', 'compensation', 'ctc', 'pay']);
  const ratingKey = findColumnKey(normalizedMap, ['performancerating', 'rating', 'perfscore', 'performance']);
  const engagementKey = findColumnKey(normalizedMap, ['engagementscore', 'jobsatisfaction', 'satisfaction', 'engagement']);

  const exitDates: string[] = [];

  const records: EmployeeRecord[] = rawRows.map((row, idx) => {
    const employeeId = idKey && String(row[idKey]).trim() ? String(row[idKey]).trim() : `EMP-${String(idx + 1).padStart(4, '0')}`;
    const employeeName = nameKey && String(row[nameKey]).trim() ? String(row[nameKey]).trim() : `Employee ${idx + 1}`;
    const department = deptKey && String(row[deptKey]).trim() ? String(row[deptKey]).trim() : 'General';
    const jobLevel = levelKey && String(row[levelKey]).trim() ? String(row[levelKey]).trim() : 'Standard';
    const jobRole = roleKey && String(row[roleKey]).trim() ? String(row[roleKey]).trim() : department;
    const location = locationKey && String(row[locationKey]).trim() ? String(row[locationKey]).trim() : 'Headquarters';
    const workMode = workModeKey && String(row[workModeKey]).trim() ? String(row[workModeKey]).trim() : 'Hybrid';

    const hireDate = hireDateKey ? parseCellDate(row[hireDateKey]) : '';
    const exitDate = exitDateKey ? parseCellDate(row[exitDateKey]) : '';

    const attrited = parseAttritionFlag(
      attritionKey ? row[attritionKey] : undefined,
      statusKey ? row[statusKey] : undefined,
      exitTypeKey ? row[exitTypeKey] : undefined,
      exitReasonKey ? row[exitReasonKey] : undefined,
      exitDate
    );

    if (attrited && exitDate && /^\d{4}-\d{2}-\d{2}$/.test(exitDate)) {
      exitDates.push(exitDate);
    }

    let exitReason = exitReasonKey ? String(row[exitReasonKey] ?? '').trim() : '';
    if (!attrited) {
      exitReason = 'Active';
    } else if (!exitReason || ['none', 'na', 'n/a', '-', 'active'].includes(exitReason.toLowerCase())) {
      exitReason = 'Not Specified';
    }

    const exitType = inferExitType(attrited, exitTypeKey ? row[exitTypeKey] : undefined, exitReason);

    let tenureYears = 0;
    const parsedYears = tenureYearsKey ? parseNumeric(row[tenureYearsKey]) : undefined;
    const parsedMonths = tenureMonthsKey ? parseNumeric(row[tenureMonthsKey]) : undefined;

    if (parsedYears !== undefined) {
      if (tenureYearsKey && normalizeHeader(tenureYearsKey).includes('month')) {
        tenureYears = Number((parsedYears / 12).toFixed(2));
      } else {
        tenureYears = Number(parsedYears.toFixed(2));
      }
    } else if (parsedMonths !== undefined) {
      tenureYears = Number((parsedMonths / 12).toFixed(2));
    } else if (hireDate) {
      const startMs = new Date(hireDate).getTime();
      const endMs = exitDate ? new Date(exitDate).getTime() : new Date('2026-03-31').getTime();
      if (!Number.isNaN(startMs) && !Number.isNaN(endMs) && endMs >= startMs) {
        tenureYears = Number(((endMs - startMs) / (365.25 * 86400 * 1000)).toFixed(2));
      }
    }

    const annualSalary = salaryKey ? parseNumeric(row[salaryKey]) : undefined;
    const performanceRating = ratingKey ? parseNumeric(row[ratingKey]) : undefined;
    const engagementScore = engagementKey ? parseNumeric(row[engagementKey]) : undefined;

    return {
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
      tenureYears: Math.max(0, tenureYears),
      hireDate,
      exitDate: attrited ? exitDate : '',
      annualSalary,
      performanceRating,
      engagementScore,
      raw: row,
    };
  });

  let reportingPeriod = '1 April 2025 – 31 March 2026';
  if (exitDates.length > 0) {
    const sortedDates = [...exitDates].sort();
    const minDate = new Date(sortedDates[0]);
    const maxDate = new Date(sortedDates[sortedDates.length - 1]);
    if (!Number.isNaN(minDate.getTime()) && !Number.isNaN(maxDate.getTime())) {
      const fmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
      reportingPeriod = `${fmt.format(minDate)} – ${fmt.format(maxDate)}`;
    }
  }

  return {
    records,
    detectedColumns,
    reportingPeriod,
    sheetName,
  };
}

function toExportRows(records: EmployeeRecord[]) {
  return records.map((r) => ({
    Employee_ID: r.employeeId,
    Employee_Name: r.employeeName,
    Department: r.department,
    Job_Level: r.jobLevel,
    Job_Role: r.jobRole,
    Location: r.location,
    Work_Mode: r.workMode,
    Status: r.status,
    Attrition: r.attrited ? 'Yes' : 'No',
    Exit_Type: r.exitType,
    Exit_Reason: r.exitReason,
    Tenure_Years: r.tenureYears,
    Hire_Date: r.hireDate,
    Exit_Date: r.exitDate,
    Annual_Salary: r.annualSalary ?? '',
    Performance_Rating: r.performanceRating ?? '',
    Engagement_Score: r.engagementScore ?? '',
  }));
}

export function exportRecordsToCsv(records: EmployeeRecord[], filename = 'AttritionLens_Filtered_Data.csv') {
  const rows = toExportRows(records);
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const csv = XLSX.utils.sheet_to_csv(worksheet);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportRecordsToXlsx(records: EmployeeRecord[], filename = 'HR_Attrition_Dataset.xlsx') {
  const rows = toExportRows(records);
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'HR_Attrition_Data');
  XLSX.writeFile(workbook, filename);
}
