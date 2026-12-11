import React, { useState, useRef, useMemo } from 'react';
import {
  Upload,
  Download,
  FileSpreadsheet,
  RotateCcw,
  ArrowUpDown,
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { DatasetMetadata, EmployeeRecord } from '../types/hr';
import { exportRecordsToCsv, exportRecordsToXlsx } from '../utils/excelParser';

interface DataManagementViewProps {
  allRecords: EmployeeRecord[];
  filteredRecords: EmployeeRecord[];
  datasetMeta: DatasetMetadata;
  onUploadFile: (file: File) => Promise<void>;
  onRestoreBuiltIn: () => void;
  uploadError: string | null;
  uploadSuccess: string | null;
  isUploading: boolean;
}

type SortKey =
  | 'employeeId'
  | 'employeeName'
  | 'department'
  | 'jobLevel'
  | 'location'
  | 'workMode'
  | 'status'
  | 'exitType'
  | 'tenureYears'
  | 'exitDate';

export function DataManagementView({
  allRecords,
  filteredRecords,
  datasetMeta,
  onUploadFile,
  onRestoreBuiltIn,
  uploadError,
  uploadSuccess,
  isUploading,
}: DataManagementViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>('employeeId');
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const sortedRecords = useMemo(() => {
    const copy = [...filteredRecords];
    copy.sort((a, b) => {
      const valA = a[sortKey];
      const valB = b[sortKey];
      if (typeof valA === 'number' && typeof valB === 'number') {
        return sortAsc ? valA - valB : valB - valA;
      }
      return sortAsc
        ? String(valA ?? '').localeCompare(String(valB ?? ''))
        : String(valB ?? '').localeCompare(String(valA ?? ''));
    });
    return copy;
  }, [filteredRecords, sortKey, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(sortedRecords.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = sortedRecords.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
    setPage(1);
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    setPage(1);
    await onUploadFile(file);
  };

  return (
    <div className="space-y-6">
      {/* Upload & Export Controls Card */}
      <section className="card-surface rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-[18px] font-bold text-[#181818]">
              Dataset Upload & Export Manager
            </h2>
            <p className="text-[13px] text-[#6E6D68] mt-0.5">
              Process Excel (.xlsx, .xls) and CSV files directly in your browser. All dashboard charts and insights update immediately.
            </p>
          </div>
          {datasetMeta.sourceType === 'uploaded' && (
            <button
              type="button"
              onClick={onRestoreBuiltIn}
              className="inline-flex items-center gap-2 rounded-lg border border-[#EBE5D3] bg-[#FFFDF5] hover:bg-[#FFF4C2] px-3.5 py-2 text-[12.5px] font-semibold text-[#181818] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Restore Built-in Dataset</span>
            </button>
          )}
        </div>

        {/* Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            void handleFiles(e.dataTransfer.files);
          }}
          className={`rounded-2xl border-2 border-dashed p-6 sm:p-8 text-center transition-colors ${
            dragActive
              ? 'border-[#D9A418] bg-[#FFF4C2]/60'
              : 'border-[#DFD7BE] bg-[#FFFDF5] hover:border-[#F4C542]'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            className="hidden"
            onChange={(e) => {
              void handleFiles(e.target.files);
              e.target.value = '';
            }}
          />
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF4C2] text-[#181818]">
            <Upload className="h-5 w-5" />
          </div>
          <h3 className="mt-3 font-display text-[15px] font-bold text-[#181818]">
            {isUploading ? 'Parsing spreadsheet in browser...' : 'Drop HR_Attrition_Dataset.xlsx or any Excel / CSV file'}
          </h3>
          <p className="mt-1 text-[12.5px] text-[#6E6D68] max-w-lg mx-auto">
            Supports Department, Job Level, Location, Work Mode, Attrition / Status, Exit Type, Exit Reason, Tenure, and Exit Date columns. Zero data leaves your browser.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg bg-[#F4C542] hover:bg-[#E7B62F] px-4 py-2 text-[13px] font-semibold text-[#181818] transition-colors cursor-pointer disabled:opacity-60"
            >
              <FileSpreadsheet className="h-4 w-4" />
              <span>Select Excel or CSV File</span>
            </button>
            <button
              type="button"
              onClick={() => exportRecordsToXlsx(allRecords, 'HR_Attrition_Dataset.xlsx')}
              className="inline-flex items-center gap-2 rounded-lg border border-[#EBE5D3] bg-[#FFFFFF] hover:bg-[#FFF4C2] px-4 py-2 text-[13px] font-medium text-[#181818] transition-colors cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Download Full Excel (.xlsx)</span>
            </button>
          </div>
        </div>

        {/* Upload Feedback */}
        {uploadError && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#E5B4B4] bg-[#FFF5F5] px-4 py-3 text-[13px] text-[#8A2020]">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{uploadError}</span>
          </div>
        )}
        {uploadSuccess && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#DFD29A] bg-[#FFF9E2] px-4 py-3 text-[13px] text-[#181818]">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#B4840B]" />
            <span>{uploadSuccess}</span>
          </div>
        )}

        {/* Active Dataset Metadata & Filtered Exports */}
        <div className="mt-5 pt-5 border-t border-[#EBE5D3] flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[12.5px] text-[#6E6D68]">
            <span>
              File: <strong className="text-[#181818]">{datasetMeta.fileName}</strong>
            </span>
            <span className="tabular-nums">
              Total rows: <strong className="text-[#181818]">{datasetMeta.rowCount.toLocaleString()}</strong>
            </span>
            <span className="tabular-nums">
              Filtered rows: <strong className="text-[#181818]">{filteredRecords.length.toLocaleString()}</strong>
            </span>
            <span>
              Period: <strong className="text-[#181818]">{datasetMeta.reportingPeriod}</strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => exportRecordsToCsv(filteredRecords, 'AttritionLens_Filtered_Data.csv')}
              disabled={filteredRecords.length === 0}
              className="inline-flex items-center gap-2 rounded-lg border border-[#EBE5D3] bg-[#FFFFFF] hover:bg-[#FFF4C2] px-3.5 py-2 text-[12.5px] font-semibold text-[#181818] transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download Filtered CSV</span>
            </button>
            <button
              type="button"
              onClick={() => exportRecordsToXlsx(filteredRecords, 'AttritionLens_Filtered_Data.xlsx')}
              disabled={filteredRecords.length === 0}
              className="inline-flex items-center gap-2 rounded-lg bg-[#181818] hover:bg-[#3A3A3A] px-3.5 py-2 text-[12.5px] font-semibold text-[#FFFFFF] transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download Filtered Excel</span>
            </button>
          </div>
        </div>
      </section>

      {/* Interactive Dataset Table */}
      <section className="card-surface rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#EBE5D3] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-[15.5px] font-bold text-[#181818]">
              Active Workforce Dataset Explorer
            </h3>
            <p className="text-[12.5px] text-[#6E6D68] mt-0.5 tabular-nums">
              Viewing {pageRows.length} rows on page {safePage} of {totalPages} ({sortedRecords.length.toLocaleString()} filtered records)
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              className="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-[#EBE5D3] bg-[#FFFFFF] hover:bg-[#FFF4C2] text-[#181818] disabled:opacity-40 cursor-pointer"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-[12.5px] font-medium text-[#181818] tabular-nums px-1.5">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              className="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-[#EBE5D3] bg-[#FFFFFF] hover:bg-[#FFF4C2] text-[#181818] disabled:opacity-40 cursor-pointer"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {sortedRecords.length === 0 ? (
          <div className="p-10 text-center text-[13.5px] text-[#6E6D68]">
            No employee records match the current filter criteria. Adjust or reset your filters to inspect data rows.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[12.5px]">
              <thead>
                <tr className="bg-[#FFFDF5] border-b border-[#EBE5D3] text-[12px] font-semibold text-[#6E6D68]">
                  {(
                    [
                      ['employeeId', 'ID'],
                      ['employeeName', 'Employee'],
                      ['department', 'Department'],
                      ['jobLevel', 'Job Level'],
                      ['location', 'Location'],
                      ['workMode', 'Work Mode'],
                      ['status', 'Status'],
                      ['exitType', 'Exit Type'],
                      ['tenureYears', 'Tenure'],
                      ['exitDate', 'Exit Date'],
                    ] as [SortKey, string][]
                  ).map(([key, label]) => (
                    <th key={key} className="py-3 px-3.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleSort(key)}
                        className="inline-flex items-center gap-1 hover:text-[#181818] cursor-pointer"
                      >
                        <span>{label}</span>
                        <ArrowUpDown className="h-3 w-3 opacity-60" />
                      </button>
                    </th>
                  ))}
                  <th className="py-3 px-3.5 whitespace-nowrap">Exit Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3EFE2]">
                {pageRows.map((r) => (
                  <tr key={r.employeeId} className="hover:bg-[#FFF9E2]/55 transition-colors">
                    <td className="py-2.5 px-3.5 font-mono text-[11.5px] text-[#6E6D68] whitespace-nowrap">
                      {r.employeeId}
                    </td>
                    <td className="py-2.5 px-3.5 font-medium text-[#181818] whitespace-nowrap">
                      {r.employeeName}
                    </td>
                    <td className="py-2.5 px-3.5 text-[#4A4A4A] whitespace-nowrap">{r.department}</td>
                    <td className="py-2.5 px-3.5 text-[#4A4A4A] whitespace-nowrap">{r.jobLevel}</td>
                    <td className="py-2.5 px-3.5 text-[#4A4A4A] whitespace-nowrap">{r.location}</td>
                    <td className="py-2.5 px-3.5 text-[#4A4A4A] whitespace-nowrap">{r.workMode}</td>
                    <td className="py-2.5 px-3.5 whitespace-nowrap font-medium text-[#181818]">
                      {r.status}
                    </td>
                    <td className="py-2.5 px-3.5 text-[#4A4A4A] whitespace-nowrap">
                      {r.attrited ? r.exitType : '—'}
                    </td>
                    <td className="py-2.5 px-3.5 tabular-nums text-[#181818] whitespace-nowrap">
                      {r.tenureYears.toFixed(1)} yrs
                    </td>
                    <td className="py-2.5 px-3.5 font-mono text-[11.5px] text-[#6E6D68] whitespace-nowrap">
                      {r.exitDate || '—'}
                    </td>
                    <td className="py-2.5 px-3.5 text-[#4A4A4A] min-w-[170px]">
                      {r.attrited ? r.exitReason : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
