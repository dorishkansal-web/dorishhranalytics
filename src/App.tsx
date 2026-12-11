import React, { useMemo, useState } from 'react';
import { createBuiltInDataset } from './data/builtInDataset';
import {
  DatasetMetadata,
  EmployeeRecord,
  FilterState,
  SidebarView,
} from './types/hr';
import {
  applyFilters,
  computeDashboardMetrics,
  extractFilterOptions,
  generateRecommendations,
  generateStorytelling,
} from './utils/analyticsEngine';
import { exportRecordsToCsv, parseSpreadsheetFile } from './utils/excelParser';
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import { FilterBar } from './components/FilterBar';
import { KpiStrip } from './components/KpiStrip';
import {
  DepartmentAttritionChart,
  ExitReasonsChart,
  JobLevelAttritionChart,
  VoluntaryInvoluntaryDonut,
} from './components/CoreCharts';
import {
  DepartmentSummaryTable,
  MonthlyAndTenureCharts,
  RecentExitsLedger,
  WorkModeAndLocationCharts,
} from './components/DeepDiveCharts';
import { StorytellingSection } from './components/StorytellingSection';
import { RecommendationsSection } from './components/RecommendationsSection';
import { DataManagementView } from './components/DataManagementView';

const INITIAL_FILTERS: FilterState = {
  department: 'All',
  jobLevel: 'All',
  location: 'All',
  workMode: 'All',
  exitType: 'All',
  searchQuery: '',
};

const BUILT_IN_RECORDS = createBuiltInDataset();

const BUILT_IN_META: DatasetMetadata = {
  fileName: 'HR_Attrition_Dataset.xlsx',
  sourceType: 'built-in',
  reportingPeriod: '1 April 2025 – 31 March 2026',
  uploadedAt: 'Built-in baseline dataset',
  rowCount: BUILT_IN_RECORDS.length,
  detectedColumns: [
    'Employee_ID',
    'Employee_Name',
    'Department',
    'Job_Level',
    'Job_Role',
    'Location',
    'Work_Mode',
    'Status',
    'Exit_Type',
    'Exit_Reason',
    'Tenure_Years',
    'Exit_Date',
  ],
};

export default function App() {
  const [records, setRecords] = useState<EmployeeRecord[]>(BUILT_IN_RECORDS);
  const [datasetMeta, setDatasetMeta] = useState<DatasetMetadata>(BUILT_IN_META);
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [activeView, setActiveView] = useState<SidebarView>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  const filterOptions = useMemo(() => extractFilterOptions(records), [records]);

  const filteredSlice = useMemo(
    () => applyFilters(records, filters),
    [records, filters]
  );

  const metrics = useMemo(
    () => computeDashboardMetrics(filteredSlice, filters),
    [filteredSlice, filters]
  );

  const storytelling = useMemo(
    () => generateStorytelling(metrics, filters, datasetMeta.reportingPeriod),
    [metrics, filters, datasetMeta.reportingPeriod]
  );

  const recommendations = useMemo(
    () => generateRecommendations(metrics, filters),
    [metrics, filters]
  );

  const handleChangeFilter = <K extends keyof FilterState>(
    key: K,
    value: FilterState[K]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  const handleUploadFile = async (file: File) => {
    setIsUploading(true);
    setUploadError(null);
    setUploadSuccess(null);

    try {
      const parsed = await parseSpreadsheetFile(file);
      setRecords(parsed.records);
      setDatasetMeta({
        fileName: file.name,
        sourceType: 'uploaded',
        reportingPeriod: parsed.reportingPeriod,
        uploadedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        rowCount: parsed.records.length,
        detectedColumns: parsed.detectedColumns,
      });
      setFilters(INITIAL_FILTERS);
      const exitCount = parsed.records.filter((r) => r.attrited).length;
      setUploadSuccess(
        `Loaded ${parsed.records.length.toLocaleString()} employee records (${exitCount.toLocaleString()} exits) from "${file.name}" (sheet: ${parsed.sheetName}).`
      );
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : 'Could not read the uploaded spreadsheet. Please verify it is a valid .xlsx, .xls, or .csv file.'
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleRestoreBuiltIn = () => {
    setRecords(BUILT_IN_RECORDS);
    setDatasetMeta(BUILT_IN_META);
    setFilters(INITIAL_FILTERS);
    setUploadError(null);
    setUploadSuccess('Restored the built-in HR_Attrition_Dataset.xlsx baseline (480 employee records).');
  };

  return (
    <div className="min-h-screen flex bg-[#FFFDF5] text-[#181818]">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        datasetMeta={datasetMeta}
        onQuickUploadClick={() => setActiveView('data')}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopHeader
          searchQuery={filters.searchQuery}
          onSearchChange={(q) => handleChangeFilter('searchQuery', q)}
          reportingPeriod={datasetMeta.reportingPeriod}
          datasetMeta={datasetMeta}
          filteredCount={filteredSlice.cohortRecords.length}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigateView={setActiveView}
          onExportCsv={() =>
            exportRecordsToCsv(
              filteredSlice.tableRecords,
              'AttritionLens_Filtered_Data.csv'
            )
          }
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-7 max-w-[1440px] w-full mx-auto space-y-7">
          {/* Interactive Cohort Filters stay persistent across all analytics views */}
          <FilterBar
            filters={filters}
            options={filterOptions}
            onChangeFilter={handleChangeFilter}
            onResetFilters={handleResetFilters}
            matchedCohortCount={filteredSlice.cohortRecords.length}
            matchedExitsCount={metrics.totalExits}
            totalDatasetCount={records.length}
          />

          {activeView === 'overview' && (
            <>
              <KpiStrip metrics={metrics} filters={filters} />

              <section aria-label="Core attrition analytics charts" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <DepartmentAttritionChart metrics={metrics} />
                <VoluntaryInvoluntaryDonut metrics={metrics} />
                <ExitReasonsChart metrics={metrics} />
                <JobLevelAttritionChart metrics={metrics} />
              </section>

              <StorytellingSection narrative={storytelling} />

              <RecommendationsSection recommendations={recommendations} />
            </>
          )}

          {activeView === 'workforce' && (
            <>
              <KpiStrip metrics={metrics} filters={filters} />
              <WorkModeAndLocationCharts metrics={metrics} />
              <JobLevelAttritionChart metrics={metrics} />
              <DepartmentSummaryTable metrics={metrics} />
            </>
          )}

          {activeView === 'attrition' && (
            <>
              <KpiStrip metrics={metrics} filters={filters} />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <DepartmentAttritionChart metrics={metrics} />
                <VoluntaryInvoluntaryDonut metrics={metrics} />
              </div>
              <MonthlyAndTenureCharts metrics={metrics} />
            </>
          )}

          {activeView === 'exits' && (
            <>
              <KpiStrip metrics={metrics} filters={filters} />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ExitReasonsChart metrics={metrics} />
                <VoluntaryInvoluntaryDonut metrics={metrics} />
              </div>
              <StorytellingSection narrative={storytelling} />
              <RecentExitsLedger exits={filteredSlice.matchingExits} />
            </>
          )}

          {activeView === 'recommendations' && (
            <>
              <StorytellingSection narrative={storytelling} />
              <RecommendationsSection recommendations={recommendations} />
            </>
          )}

          {activeView === 'data' && (
            <DataManagementView
              allRecords={records}
              filteredRecords={filteredSlice.tableRecords}
              datasetMeta={datasetMeta}
              onUploadFile={handleUploadFile}
              onRestoreBuiltIn={handleRestoreBuiltIn}
              uploadError={uploadError}
              uploadSuccess={uploadSuccess}
              isUploading={isUploading}
            />
          )}
        </main>
      </div>
    </div>
  );
}
