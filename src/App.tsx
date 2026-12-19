import React, { useState } from 'react';
import { TopNavBar, AppView } from './components/header/TopNavBar';
import { PowerBiRibbon } from './components/powerbi/PowerBiRibbon';
import { PowerBiCanvas, ReportPage } from './components/powerbi/PowerBiCanvas';
import { PowerBiFilterSlicers, SlicerState } from './components/powerbi/PowerBiFilterSlicers';
import { PowerBiFieldsPane } from './components/powerbi/PowerBiFieldsPane';
import { AgentMeshVisualizer } from './components/agents/AgentMeshVisualizer';
import { SqlServerStudio } from './components/sql/SqlServerStudio';
import { GlossaryView } from './components/glossary/GlossaryView';
import { AwsArchitectureView } from './components/architecture/AwsArchitectureView';
import { DaxCodeModal } from './components/modals/DaxCodeModal';
import { PbidsModal } from './components/modals/PbidsModal';
import { DataSourceManagerModal } from './components/modals/DataSourceManagerModal';
import { MultiAgentExecutionPlan } from './types/insurance';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('powerbi');
  const [activeReportPage, setActiveReportPage] = useState<ReportPage>('overview');

  // Multi-Agent Execution State (Synchronized with Power BI)
  const [activeAgentExecution, setActiveAgentExecution] = useState<MultiAgentExecutionPlan | null>(null);

  // SQL Server Data Source Configuration
  const [sqlEndpoint, setSqlEndpoint] = useState('tcp:insurance-sql.prod.database.windows.net,1433');
  const [databaseName, setDatabaseName] = useState('InsuranceEnterpriseDW');

  // Slicer Filter State for Power BI
  const [slicers, setSlicers] = useState<SlicerState>({
    productLine: 'All',
    policyStatus: 'All',
    fraudTier: 'All',
    state: 'All'
  });

  // UI Panes Visibility
  const [isFiltersOpen, setIsFiltersOpen] = useState(true);
  const [isFieldsOpen, setIsFieldsOpen] = useState(true);
  const [lastRefreshedAt, setLastRefreshedAt] = useState(() => new Date().toLocaleTimeString());

  // Modals
  const [isDaxModalOpen, setIsDaxModalOpen] = useState(false);
  const [isPbidsModalOpen, setIsPbidsModalOpen] = useState(false);
  const [isDataSourceManagerOpen, setIsDataSourceManagerOpen] = useState(false);

  const handleResetSlicers = () => {
    setSlicers({
      productLine: 'All',
      policyStatus: 'All',
      fraudTier: 'All',
      state: 'All'
    });
  };

  const handleRefreshData = () => {
    setLastRefreshedAt(new Date().toLocaleTimeString());
  };

  const handleDrillDownProduct = (productLine: string) => {
    setSlicers(prev => ({
      ...prev,
      productLine: productLine as any
    }));
  };

  const handleSwitchToPowerBi = (plan?: MultiAgentExecutionPlan) => {
    if (plan) {
      setActiveAgentExecution(plan);
      setActiveReportPage('agent_query');
    }
    setActiveView('powerbi');
  };

  const handleExecutionComplete = (plan: MultiAgentExecutionPlan) => {
    setActiveAgentExecution(plan);
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-900 text-slate-100 font-sans">
      {/* Universal 3-Zone Top Navigation Bar */}
      <TopNavBar
        activeView={activeView}
        onSelectView={setActiveView}
        onOpenNewQuery={() => setActiveView('agents')}
      />

      {/* Main Workspace Router */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* VIEW 1: POWER BI REPORTING SUITE */}
        {activeView === 'powerbi' && (
          <div className="flex-1 flex flex-col h-full overflow-hidden">
            {/* Top Power BI Ribbon Bar */}
            <PowerBiRibbon
              onRefreshData={handleRefreshData}
              onOpenDaxModal={() => setIsDaxModalOpen(true)}
              onOpenPbidsModal={() => setIsPbidsModalOpen(true)}
              onOpenSmartNarrative={() => setActiveReportPage('insights')}
              onToggleFilters={() => setIsFiltersOpen(prev => !prev)}
              onToggleFieldsPane={() => setIsFieldsOpen(prev => !prev)}
              isFiltersOpen={isFiltersOpen}
              isFieldsOpen={isFieldsOpen}
              lastRefreshedAt={lastRefreshedAt}
              onOpenDataSourceManager={() => setIsDataSourceManagerOpen(true)}
              hasAgentQuery={Boolean(activeAgentExecution)}
              onOpenAgentReport={() => setActiveReportPage('agent_query')}
            />

            {/* Power BI Canvas Split Layout */}
            <div className="flex-1 flex h-full overflow-hidden">
              {/* Left Slicers Drawer */}
              {isFiltersOpen && (
                <PowerBiFilterSlicers
                  slicers={slicers}
                  onChange={setSlicers}
                  onReset={handleResetSlicers}
                  onClose={() => setIsFiltersOpen(false)}
                />
              )}

              {/* Center Interactive Report Canvas */}
              <PowerBiCanvas
                slicers={slicers}
                activePage={activeReportPage}
                onPageChange={setActiveReportPage}
                onOpenAgentMesh={() => setActiveView('agents')}
                onDrillDownProduct={handleDrillDownProduct}
                agentPlan={activeAgentExecution}
              />

              {/* Right Data Fields & DAX Pane */}
              {isFieldsOpen && (
                <PowerBiFieldsPane
                  onSelectMeasure={() => setIsDaxModalOpen(true)}
                />
              )}
            </div>
          </div>
        )}

        {/* VIEW 2: MULTI-AGENT ARCHITECTURE */}
        {activeView === 'agents' && (
          <AgentMeshVisualizer
            onSwitchToPowerBi={handleSwitchToPowerBi}
            onSwitchToSql={() => setActiveView('sql')}
            sqlEndpoint={sqlEndpoint}
            onExecutionComplete={handleExecutionComplete}
            initialPlan={activeAgentExecution}
          />
        )}

        {/* VIEW 3: SQL SERVER STUDIO */}
        {activeView === 'sql' && (
          <SqlServerStudio
            endpoint={sqlEndpoint}
            onSendToPowerBi={() => setActiveView('powerbi')}
            onOpenDataSourceManager={() => setIsDataSourceManagerOpen(true)}
          />
        )}

        {/* VIEW 4: ACTUARIAL GLOSSARY */}
        {activeView === 'glossary' && (
          <GlossaryView />
        )}

        {/* VIEW 5: AWS CLOUD ARCHITECTURE */}
        {activeView === 'architecture' && (
          <AwsArchitectureView />
        )}
      </main>

      {/* Modals */}
      <DaxCodeModal
        isOpen={isDaxModalOpen}
        onClose={() => setIsDaxModalOpen(false)}
      />

      <PbidsModal
        isOpen={isPbidsModalOpen}
        onClose={() => setIsPbidsModalOpen(false)}
        sqlEndpoint={sqlEndpoint}
        database={databaseName}
      />

      <DataSourceManagerModal
        isOpen={isDataSourceManagerOpen}
        onClose={() => setIsDataSourceManagerOpen(false)}
        sqlEndpoint={sqlEndpoint}
        onUpdateEndpoint={(ep, db) => {
          setSqlEndpoint(ep);
          setDatabaseName(db);
        }}
        onDataChanged={handleRefreshData}
      />
    </div>
  );
}
